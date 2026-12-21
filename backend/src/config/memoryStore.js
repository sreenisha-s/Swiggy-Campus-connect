import crypto from 'crypto';
import bcrypt from 'bcryptjs';

/**
 * Lightweight zero-dependency in-memory store that mirrors the Mongoose
 * model API used by Swiggy Campus Connect. Activated automatically when
 * USE_NO_DB=true or when no external MONGO_URI is configured.
 */

let memoryMode = false;
export const isMemoryMode = () => memoryMode;
export const setMemoryMode = (val) => {
  memoryMode = Boolean(val);
};

const collections = {
  students: [],
  grouporders: [],
  lunchslots: [],
};

const newId = () => crypto.randomBytes(12).toString('hex');
const cloneData = (obj) => JSON.parse(JSON.stringify(obj));

const matchesFilter = (doc, filter = {}) =>
  Object.entries(filter).every(([key, val]) => {
    if (key === 'members.student') {
      return Array.isArray(doc.members) && doc.members.some((m) => String(m.student) === String(val));
    }
    return String(doc[key]) === String(val);
  });

const projectDoc = (doc, selectStr) => {
  if (!doc) return null;
  const clone = cloneData(doc);
  if (selectStr && selectStr.includes('-password')) {
    delete clone.password;
  }
  return clone;
};

class MemoryQuery {
  constructor(items, { single = false, collectionName = '' } = {}) {
    this._items = items;
    this._single = single;
    this._collectionName = collectionName;
    this._select = '';
    this._sort = null;
    this._limit = null;
    this._populates = [];
  }

  select(str) {
    this._select = str || '';
    return this;
  }

  sort(sortObj) {
    this._sort = sortObj;
    return this;
  }

  limit(n) {
    this._limit = n;
    return this;
  }

  populate(field) {
    this._populates.push(field);
    return this;
  }

  _resolve() {
    let list = this._items.map((d) => projectDoc(d, this._select));

    if (this._populates.length > 0 && this._collectionName === 'lunchslots') {
      list = list.map((slot) => {
        if (this._populates.includes('groupOrder') && slot.groupOrder) {
          const grp = collections.grouporders.find((g) => String(g._id) === String(slot.groupOrder));
          slot.groupOrder = grp ? cloneData(grp) : null;
        }
        if (this._populates.includes('coordinator') && slot.coordinator) {
          const coord = collections.students.find((s) => String(s._id) === String(slot.coordinator));
          slot.coordinator = coord
            ? { _id: coord._id, name: coord.name, hostel: coord.hostel }
            : null;
        }
        return slot;
      });
    }

    if (this._sort) {
      const [[field, dir]] = Object.entries(this._sort);
      list.sort((a, b) => {
        const av = a[field] || '';
        const bv = b[field] || '';
        return dir < 0 ? (bv > av ? 1 : -1) : av > bv ? 1 : -1;
      });
    }

    if (this._limit) {
      list = list.slice(0, this._limit);
    }

    if (this._single) {
      const item = list[0] || null;
      if (item && this._collectionName === 'students') {
        item.matchPassword = async (entered) => bcrypt.compare(entered, item.password || '');
        item.save = async () => {
          const idx = collections.students.findIndex((s) => String(s._id) === String(item._id));
          if (idx >= 0) {
            collections.students[idx] = { ...collections.students[idx], ...item, updatedAt: new Date().toISOString() };
          }
          return item;
        };
      }
      if (item && this._collectionName === 'grouporders') {
        item.save = async () => saveGroupDoc(item);
      }
      return item;
    }

    return list;
  }

  then(resolve, reject) {
    try {
      resolve(this._resolve());
    } catch (err) {
      reject(err);
    }
  }
}

const assignSubdocIds = (group) => {
  if (Array.isArray(group.members)) {
    group.members = group.members.map((m) => ({
      _id: m._id || newId(),
      ...m,
      items: Array.isArray(m.items)
        ? m.items.map((it) => ({ _id: it._id || newId(), ...it }))
        : [],
    }));
  }
  return group;
};

const saveGroupDoc = async (doc) => {
  assignSubdocIds(doc);
  doc.updatedAt = new Date().toISOString();
  const idx = collections.grouporders.findIndex((g) => String(g._id) === String(doc._id));
  if (idx >= 0) {
    collections.grouporders[idx] = cloneData(doc);
  } else {
    doc._id = doc._id || newId();
    doc.createdAt = doc.createdAt || new Date().toISOString();
    collections.grouporders.push(cloneData(doc));
  }
  return doc;
};

export const memoryStudentModel = {
  async countDocuments() {
    return collections.students.length;
  },
  findOne(filter) {
    const found = collections.students.filter((s) => matchesFilter(s, filter));
    return new MemoryQuery(found, { single: true, collectionName: 'students' });
  },
  findById(id) {
    const found = collections.students.filter((s) => String(s._id) === String(id));
    return new MemoryQuery(found, { single: true, collectionName: 'students' });
  },
  async findByIdAndUpdate(id, updates) {
    const idx = collections.students.findIndex((s) => String(s._id) === String(id));
    if (idx < 0) return null;
    collections.students[idx] = {
      ...collections.students[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return projectDoc(collections.students[idx], '-password');
  },
  async create(data) {
    const insertOne = async (item) => {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(item.password, salt);
      const doc = {
        _id: newId(),
        college: 'Bannari Amman Institute of Technology',
        hostel: 'Hostel Block A',
        roomNumber: '204',
        phone: '',
        dietaryPreference: 'all',
        defaultBudget: '100-150',
        preferredLunchSlot: '12:30 PM - 1:00 PM',
        walletBalance: 0,
        rewardPoints: 0,
        totalOrdersCount: 0,
        firstOrderUsed: false,
        walletHistory: [],
        isDemo: false,
        ...item,
        email: String(item.email).toLowerCase().trim(),
        password: hashedPassword,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      collections.students.push(doc);
      const out = cloneData(doc);
      out.matchPassword = async (entered) => bcrypt.compare(entered, doc.password);
      return out;
    };
    if (Array.isArray(data)) {
      return Promise.all(data.map(insertOne));
    }
    return insertOne(data);
  },
};

export function MemoryGroupOrder(data) {
  const doc = assignSubdocIds({
    _id: newId(),
    status: 'open',
    maxMembers: 5,
    itemsSubtotal: 0,
    deliveryCharge: 30,
    platformFee: 6,
    discountAmount: 0,
    combinedTotal: 0,
    members: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...data,
  });
  doc.save = () => saveGroupDoc(doc);
  return doc;
}

MemoryGroupOrder.collection = {
  dropIndex: async () => {},
};
MemoryGroupOrder.countDocuments = async () => collections.grouporders.length;
MemoryGroupOrder.find = (filter = {}) => {
  const found = collections.grouporders.filter((g) => matchesFilter(g, filter));
  return new MemoryQuery(found, { single: false, collectionName: 'grouporders' });
};
MemoryGroupOrder.findOne = (filter = {}) => {
  const found = collections.grouporders.filter((g) => matchesFilter(g, filter));
  return new MemoryQuery(found, { single: true, collectionName: 'grouporders' });
};
MemoryGroupOrder.findById = (id) => {
  const found = collections.grouporders.filter((g) => String(g._id) === String(id));
  return new MemoryQuery(found, { single: true, collectionName: 'grouporders' });
};

export const memoryLunchSlotModel = {
  find(filter = {}) {
    const found = collections.lunchslots.filter((l) => matchesFilter(l, filter));
    return new MemoryQuery(found, { single: false, collectionName: 'lunchslots' });
  },
  findById(id) {
    const found = collections.lunchslots.filter((l) => String(l._id) === String(id));
    return new MemoryQuery(found, { single: true, collectionName: 'lunchslots' });
  },
  async create(data) {
    const insertOne = (item) => {
      const doc = {
        _id: newId(),
        hostelZone: 'Hostel Block A & B',
        notes: '',
        isDemo: false,
        ...item,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      collections.lunchslots.push(doc);
      return cloneData(doc);
    };
    if (Array.isArray(data)) {
      return data.map(insertOne);
    }
    return insertOne(data);
  },
};
