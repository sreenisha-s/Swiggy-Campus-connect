/**
 * Recalculates each member's subtotal, transparent delivery/platform fee split,
 * and combined group total.
 * Note: Delivery charges and platform fees are split equally among members who
 * have added items (or across all members if no items are added yet).
 */
export const recalculateGroupTotals = (group) => {
  let itemsSubtotal = 0;

  group.members.forEach((member) => {
    const memberSub = member.items.reduce(
      (sum, item) => sum + Number(item.menuPrice) * Number(item.quantity),
      0
    );
    member.subtotal = Math.round(memberSub * 100) / 100;
    itemsSubtotal += member.subtotal;
  });

  group.itemsSubtotal = Math.round(itemsSubtotal * 100) / 100;

  const activeMembers = group.members.filter((m) => m.items.length > 0);
  const splitCount = activeMembers.length > 0 ? activeMembers.length : Math.max(group.members.length, 1);

  const totalFees = Number(group.deliveryCharge || 0) + Number(group.platformFee || 0);
  const perMemberFee = Math.round((totalFees / splitCount) * 100) / 100;

  group.members.forEach((member) => {
    const getsFee = activeMembers.length > 0 ? member.items.length > 0 : true;
    member.deliveryShare = getsFee ? perMemberFee : 0;
    member.totalPayable = Math.round((member.subtotal + member.deliveryShare) * 100) / 100;
  });

  const rawCombined =
    group.itemsSubtotal + totalFees - Number(group.discountAmount || 0);
  group.combinedTotal = Math.max(0, Math.round(rawCombined * 100) / 100);

  return group;
};
