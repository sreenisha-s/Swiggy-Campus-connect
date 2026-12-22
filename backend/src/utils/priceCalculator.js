/**
 * Recalculates each member's subtotal, transparent delivery/platform fee split,
 * and combined group total.
 * Supports two split modes:
 * - 'item': Each member pays for their own items + equal share of delivery/platform fees.
 * - 'equal': Combined group total (items + fees - discount) is split equally across members.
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

  const totalFees = Number(group.deliveryCharge || 0) + Number(group.platformFee || 0);
  const rawCombined =
    group.itemsSubtotal + totalFees - Number(group.discountAmount || 0);
  group.combinedTotal = Math.max(0, Math.round(rawCombined * 100) / 100);

  const splitMode = group.splitMode === 'equal' ? 'equal' : 'item';
  const activeMembers = group.members.filter((m) => m.items.length > 0);

  if (splitMode === 'equal') {
    const memberCount = Math.max(group.members.length, 1);
    const equalShare = Math.round((group.combinedTotal / memberCount) * 100) / 100;
    const perMemberFee = Math.round((totalFees / memberCount) * 100) / 100;

    group.members.forEach((member) => {
      member.deliveryShare = perMemberFee;
      member.totalPayable = group.combinedTotal > 0 ? equalShare : 0;
    });
  } else {
    const splitCount =
      activeMembers.length > 0 ? activeMembers.length : Math.max(group.members.length, 1);
    const perMemberFee = Math.round((totalFees / splitCount) * 100) / 100;

    group.members.forEach((member) => {
      const getsFee = activeMembers.length > 0 ? member.items.length > 0 : true;
      member.deliveryShare = getsFee ? perMemberFee : 0;
      member.totalPayable = Math.round((member.subtotal + member.deliveryShare) * 100) / 100;
    });
  }

  return group;
};
