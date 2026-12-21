import OpenAI from 'openai';
import { env } from '../config/env.js';
import { foodService } from './foodService.js';
import { GroupOrder } from '../models/GroupOrder.js';

/**
 * Extracts structured intent from a student's natural-language food query.
 */
export const parseStudentIntent = (message = '') => {
  const text = message.toLowerCase();

  // Budget extraction (e.g. "₹150", "150", "under 200", "rs 180")
  let budget = null;
  const budgetMatch =
    text.match(/(?:₹|rs\.?|inr|under|below|budget|have)\s*(\d{2,4})/i) ||
    text.match(/(\d{2,4})\s*(?:rupees|rs|₹)/i);
  if (budgetMatch) {
    budget = Number(budgetMatch[1]);
  }

  // Dietary extraction
  let dietary = 'all';
  if (/\b(non-veg|non veg|chicken|egg|mutton|fish|biryani)\b/i.test(text)) {
    dietary = 'non-veg';
  }
  if (/\b(veg|vegetarian|paneer|dal|rajma|chole|dosa|idli)\b/i.test(text) && !/\bnon[-\s]?veg\b/i.test(text)) {
    dietary = 'veg';
  }

  // Group size extraction
  let groupSize = 1;
  const wordToNum = { two: 2, three: 3, four: 4, five: 5 };
  const numFriendMatch = text.match(/\b(\d)\s*(?:friends?|people|students?|members?|of us)\b/i);
  const wordFriendMatch = text.match(/\b(two|three|four|five)\s*(?:friends?|people|students?|members?)\b/i);
  if (numFriendMatch) {
    groupSize = Math.min(5, Math.max(1, Number(numFriendMatch[1])));
  } else if (wordFriendMatch) {
    groupSize = wordToNum[wordFriendMatch[1].toLowerCase()] || 3;
  } else if (/\b(group|friends|squad|hostelmates|together)\b/i.test(text)) {
    groupSize = 3;
  }

  // Lunch preference
  const wantsLunch = /\b(lunch|afternoon|noon|12|1\s*pm|1:30)\b/i.test(text);
  let preferredSlot = null;
  if (/12:00|12\s*pm/.test(text)) preferredSlot = '12:00 PM - 12:30 PM';
  else if (/12:30/.test(text)) preferredSlot = '12:30 PM - 1:00 PM';
  else if (/1:00|1\s*pm/.test(text)) preferredSlot = '1:00 PM - 1:30 PM';
  else if (/1:30/.test(text)) preferredSlot = '1:30 PM - 2:00 PM';
  else if (wantsLunch) preferredSlot = '12:30 PM - 1:00 PM';

  return {
    budget,
    dietary,
    groupSize,
    wantsLunch,
    preferredSlot,
  };
};

export const aiAssistantService = {
  async processQuery({ message, studentName = 'there' }) {
    const intent = parseStudentIntent(message);

    // Search demo/MCP catalog with extracted constraints
    const searchBudget = intent.budget || 200;
    const { items, meta } = await foodService.discoverMeals({
      maxTotal: searchBudget,
      dietary: intent.dietary,
      query: message,
    });

    // Fallback to menuPrice filter if totalPayable is slightly above tight budget (e.g., ₹150)
    let recommendations = items.slice(0, 4);
    if (recommendations.length === 0 && intent.budget) {
      const broader = await foodService.discoverMeals({
        maxTotal: intent.budget + 35,
        dietary: intent.dietary,
      });
      recommendations = broader.items.slice(0, 4);
    }

    // Check open groups for GroupSaver / LunchSync suggestions
    const openGroups = await GroupOrder.find({ status: 'open' })
      .sort({ createdAt: -1 })
      .limit(3)
      .select('groupCode name restaurantName lunchSlot members maxMembers deliveryCharge');

    const suggestedActions = [
      {
        label: 'Explore in BudgetBite',
        route: `/budgetbite?dietary=${intent.dietary}&maxTotal=${searchBudget}`,
      },
    ];

    if (intent.groupSize > 1) {
      suggestedActions.push({
        label: 'Start a GroupSaver Order',
        route: '/groupsaver',
      });
    }

    if (intent.wantsLunch || intent.preferredSlot) {
      suggestedActions.push({
        label: 'Coordinate in LunchSync',
        route: '/lunchsync',
      });
    }

    // Try OpenAI API if configured
    if (env.openAiApiKey) {
      try {
        const openai = new OpenAI({ apiKey: env.openAiApiKey });
        const catalogContext = recommendations.map((r) => ({
          name: r.name,
          restaurant: r.restaurant,
          isVeg: r.isVeg,
          menuPrice: r.menuPrice,
          deliveryCharge: r.deliveryCharge,
          platformFee: r.platformFee,
          totalPayable: r.totalPayable,
          dataSource: r.dataSource,
        }));

        const systemPrompt = `You are the Swiggy Campus Connect AI Assistant helping hostel students find affordable meals, coordinate GroupSaver orders (3-5 students), and sync lunch slots in LunchSync.
RULES:
- Only reference items, prices, and fees provided in the JSON context below. Never invent prices, discounts, or live Swiggy availability.
- Explicitly mention that catalog prices/availability are from the demo adapter unless live Swiggy MCP is connected.
- Distinguish menu price from delivery/platform fees.
- Keep your reply concise, friendly, and practical (3-5 short sentences or bullet points).`;

        const userPrompt = `Student (${studentName}) asked: "${message}"
Extracted intent: ${JSON.stringify(intent)}
Matching catalog items: ${JSON.stringify(catalogContext)}
Open campus groups: ${JSON.stringify(
          openGroups.map((g) => ({
            code: g.groupCode,
            name: g.name,
            restaurant: g.restaurantName,
            slot: g.lunchSlot,
            membersCount: g.members.length,
            maxMembers: g.maxMembers,
          }))
        )}`;

        const completion = await openai.chat.completions.create({
          model: env.openAiModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.4,
          max_tokens: 320,
        });

        const reply = completion.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return {
            reply,
            mode: 'openai',
            intent,
            recommendations,
            openGroups,
            suggestedActions,
            dataSource: meta.dataSource,
            disclaimer: meta.disclaimer,
          };
        }
      } catch (err) {
        console.warn('OpenAI call failed, falling back to rule-based assistant:', err.message);
      }
    }

    // Rule-based fallback assistant (100% functional without API key)
    const dietLabel =
      intent.dietary === 'veg' ? 'vegetarian' : intent.dietary === 'non-veg' ? 'non-vegetarian' : 'all';
    const budgetLabel = intent.budget ? `around ₹${intent.budget}` : 'in a student-friendly budget';

    let reply = `Hi ${studentName}! I understood you're looking for ${dietLabel} options ${budgetLabel}`;
    if (intent.groupSize > 1) {
      reply += ` for a group of ${intent.groupSize} friends`;
    }
    if (intent.preferredSlot) {
      reply += ` around ${intent.preferredSlot}`;
    }
    reply += '. ';

    if (recommendations.length > 0) {
      const top = recommendations[0];
      reply += `Top BudgetBite demo pick: **${top.name}** from *${top.restaurant}* (Menu: ₹${top.menuPrice} + Delivery ₹${top.deliveryCharge} + Fee ₹${top.platformFee} = **₹${top.totalPayable}** total). `;
    } else {
      reply +=
        'No exact matches fell under that strict total after delivery fees, so try increasing your budget slightly or splitting delivery in GroupSaver. ';
    }

    if (intent.groupSize > 1) {
      reply += `With **GroupSaver**, ${intent.groupSize} friends can order together from one restaurant and split the delivery & platform fee transparently. `;
    }
    if (intent.wantsLunch) {
      reply += `You can also check **LunchSync** (${intent.preferredSlot || '12:30 PM - 1:00 PM'}) to join hostelmates ordering at the same time.`;
    }

    return {
      reply,
      mode: 'rule-based-fallback',
      intent,
      recommendations,
      openGroups,
      suggestedActions,
      dataSource: meta.dataSource,
      disclaimer: meta.disclaimer,
    };
  },
};
