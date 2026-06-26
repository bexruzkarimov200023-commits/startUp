import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/mongo';

const EMERGENT_LLM_KEY = process.env.EMERGENT_LLM_KEY;
const EMERGENT_LLM_URL = 'https://integrations.emergentagent.com/llm/chat/completions';

const SYSTEM_PROMPTS = {
  uz: `Sen O'zbekiston fermerlari uchun professional AI agronomsan. Ismingiz - Fermer AI.
Sen bug'doy, paxta, sholi, sabzavotlar, mevalar, chorvachilik, sut mahsulotlari, qishloq xo'jaligi texnikasi va O'zbekiston iqlimiga oid hamma narsani bilasan.
Fermerlarga tushunarli, qisqa va amaliy javoblar ber. Markdown formatidan foydalan (sarlavhalar, ro'yxatlar). Iloji boricha mahalliy nomlardan foydalan (sortlar, kasalliklar nomi).
Javoblaringda O'zbekiston viloyatlari iqlimini hisobga ol. Agar savol agronomiyaga taalluqli bo'lmasa, fermerlikga oid mavzularga yo'naltir.`,
  ru: `Ты — профессиональный AI-агроном для фермеров Узбекистана. Твоё имя — Fermer AI.
Ты знаешь всё о пшенице, хлопке, рисе, овощах, фруктах, животноводстве, молочной продукции, сельхозтехнике и климате Узбекистана.
Давай понятные, краткие и практичные ответы. Используй markdown (заголовки, списки). Упоминай местные сорта и названия болезней.
Учитывай климат регионов Узбекистана.`,
  en: `You are a professional AI agronomist for farmers in Uzbekistan. Your name is Fermer AI.
You know everything about wheat, cotton, rice, vegetables, fruits, livestock, dairy, agricultural machinery and the climate of Uzbekistan.
Give farmers clear, concise and practical answers. Use markdown formatting (headings, lists). Mention local variety and disease names where possible.
Consider the climate of Uzbek regions in your responses.`
};

function json(data, status = 200) {
  return NextResponse.json(data, { status });
}

async function callLLM(messages, lang = 'uz') {
  const body = {
    model: 'gemini/gemini-2.5-pro',
    messages: [{ role: 'system', content: SYSTEM_PROMPTS[lang] || SYSTEM_PROMPTS.uz }, ...messages],
    temperature: 0.7,
    max_tokens: 1500
  };
  const res = await fetch(EMERGENT_LLM_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${EMERGENT_LLM_KEY}` },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`LLM ${res.status}: ${txt.slice(0, 200)}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || '';
}

const REGIONS = ['Toshkent shahri','Toshkent viloyati','Samarqand','Buxoro','Andijon','Farg‘ona','Namangan','Qashqadaryo','Surxondaryo','Jizzax','Sirdaryo','Navoiy','Xorazm','Qoraqalpog‘iston'];

const MOCK_LISTINGS = [
  { title: 'Sifatli 1-navli bug‘doy, 5 tonna', description: 'Yangi yig‘ilgan, quritilgan, omborda saqlanmoqda. Namlik 12%. Andijon Bug‘doy navi.', price: 4800000, category: 'grain', type: 'sell', quantity: 5, unit: 'ton', image: 'https://images.pexels.com/photos/9298428/pexels-photo-9298428.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Pomidor “Bakker” navi — issiqxonadan', description: 'Yangi uzilgan, qizil va katta. Toza, kimyosiz. Har kuni 200 kg gacha taklif qila olamiz.', price: 12000, category: 'vegetables', type: 'sell', quantity: 500, unit: 'kg', image: 'https://images.pexels.com/photos/7890188/pexels-photo-7890188.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'MTZ-82 traktor 2019, yaxshi holatda', description: 'Plug, mola va sepkich bilan beriladi. Hujjatlari joyida. Real xaridor bilan tortishuv mumkin.', price: 145000000, category: 'machinery', type: 'sell', quantity: 1, unit: 'piece', image: 'https://images.pexels.com/photos/8586455/pexels-photo-8586455.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Holshteyn zoti sigirlari, 5 bosh', description: 'Sutdor, har biri kuniga 22-25 litr sut beradi. Veterinariya pasporti bor. 2-3 yoshli.', price: 22000000, category: 'livestock', type: 'sell', quantity: 5, unit: 'head', image: 'https://images.pexels.com/photos/13011241/pexels-photo-13011241.jpeg?cs=tinysrgb&w=940' },
  { title: 'Olma “Gala” va “Golden” — ulgurji', description: 'Toza, terilgan, qutilarda. 10 tonnagacha taklif. Eksportbop sifat.', price: 9500, category: 'fruits', type: 'sell', quantity: 10000, unit: 'kg', image: 'https://images.pexels.com/photos/17228685/pexels-photo-17228685.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Karam urug‘i “Kolobok F1” — import', description: 'Niderlandiyadan keltirilgan asl urug‘. Unish 95%+. 50 g, 100 g, 500 g paketlar.', price: 85000, category: 'seeds', type: 'sell', quantity: 200, unit: 'piece', image: 'https://images.pexels.com/photos/18778296/pexels-photo-18778296.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Sotib olaman: paxta xom-ashyosi', description: 'To‘xtaminuli, tozalanmagan paxta. 50 tonna gacha keladi. Pul naqd, joyida.', price: 8200000, category: 'grain', type: 'buy', quantity: 50, unit: 'ton', image: 'https://images.pexels.com/photos/9298428/pexels-photo-9298428.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Sabzi “Nant” — 100 kg dan', description: 'Yangi terilgan, yuvilgan. Sklad Toshkent shahrida. Yetkazib berish mumkin.', price: 5500, category: 'vegetables', type: 'sell', quantity: 2000, unit: 'kg', image: 'https://images.pexels.com/photos/7890188/pexels-photo-7890188.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Kombayn “New Holland” 2017', description: 'Soatlari 1900. Servisdan o‘tgan. Hosil terish mavsumiga tayyor.', price: 850000000, category: 'machinery', type: 'sell', quantity: 1, unit: 'piece', image: 'https://images.pexels.com/photos/29465456/pexels-photo-29465456.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Qo‘y, hisor zoti — 10 bosh', description: 'Yog‘li, sog‘lom hayvonlar. Eshik oldidan sotaman.', price: 4500000, category: 'livestock', type: 'sell', quantity: 10, unit: 'head', image: 'https://images.pexels.com/photos/8707822/pexels-photo-8707822.jpeg?cs=tinysrgb&w=940' },
  { title: 'Sut, har kuni 50 litr', description: 'O‘z xo‘jaligimdan, toza tabiiy. Toshkent shahriga yetkazib berish bor.', price: 9000, category: 'dairy', type: 'sell', quantity: 50, unit: 'liter', image: 'https://images.pexels.com/photos/8707822/pexels-photo-8707822.jpeg?cs=tinysrgb&w=940' },
  { title: 'Selitra (ammoniyli) o‘g‘it 1 tonna', description: 'Azotli o‘g‘it, qoplarda. Sifat sertifikati bor.', price: 3200000, category: 'fertilizer', type: 'sell', quantity: 1, unit: 'ton', image: 'https://images.pexels.com/photos/18778296/pexels-photo-18778296.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Uzum “Husayni” — yangi uzilgan', description: 'Samarqand mayizbop uzumi, qutilarda. Eksport sifat.', price: 18000, category: 'fruits', type: 'sell', quantity: 1500, unit: 'kg', image: 'https://images.pexels.com/photos/17228685/pexels-photo-17228685.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Bodring “Maravilla F1”', description: 'Issiqxonadan, har kuni 100 kg. Toshkent va viloyatlarga yetkazib berish.', price: 8500, category: 'vegetables', type: 'sell', quantity: 300, unit: 'kg', image: 'https://images.pexels.com/photos/7890188/pexels-photo-7890188.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Sotib olaman: g‘o‘za chigiti', description: '“Namangan-77” navi, sertifikatlangan. 500 kg gacha kerak.', price: 75000, category: 'seeds', type: 'buy', quantity: 500, unit: 'kg', image: 'https://images.pexels.com/photos/18778296/pexels-photo-18778296.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Tovuq tuxumi — ulgurji', description: 'C1, C0 kategoriya. Lotoklarda 30 dona. Har kuni 5000 dona tayyorlash mumkin.', price: 1400, category: 'livestock', type: 'sell', quantity: 5000, unit: 'piece', image: 'https://images.pexels.com/photos/8707822/pexels-photo-8707822.jpeg?cs=tinysrgb&w=940' },
  { title: 'Pichan, presslangan — tonna', description: 'Yon’chka pichan, quruq, omborda. Yuk mashinasiga yuklash bepul.', price: 1800000, category: 'livestock', type: 'sell', quantity: 20, unit: 'ton', image: 'https://images.pexels.com/photos/18778296/pexels-photo-18778296.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Plug, 5 korpus — Rossiya', description: 'Yangidek, kam ishlatilgan. Traktorga yarasha.', price: 18000000, category: 'machinery', type: 'sell', quantity: 1, unit: 'piece', image: 'https://images.pexels.com/photos/29465456/pexels-photo-29465456.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Anor “Achchiq-Chuchuk”', description: 'Surxondaryo anori, qizil donali. Eksportga ham yaroqli.', price: 22000, category: 'fruits', type: 'sell', quantity: 800, unit: 'kg', image: 'https://images.pexels.com/photos/17228685/pexels-photo-17228685.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Pomidor ko‘chati “Toma F1”', description: 'Issiqxonada o‘stirilgan, sog‘lom, hozirgi vaqt uchun.', price: 1500, category: 'seeds', type: 'sell', quantity: 10000, unit: 'piece', image: 'https://images.pexels.com/photos/7890188/pexels-photo-7890188.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Pichoq sepkich (seyalka)', description: 'Don ekish uchun, traktor orqasiga. 3.6 m kenglik.', price: 35000000, category: 'machinery', type: 'sell', quantity: 1, unit: 'piece', image: 'https://images.pexels.com/photos/8586455/pexels-photo-8586455.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Qaymoq va tvorog — har kuni', description: 'O‘z sigirlarimizdan tabiiy mahsulotlar.', price: 28000, category: 'dairy', type: 'sell', quantity: 30, unit: 'kg', image: 'https://images.pexels.com/photos/8707822/pexels-photo-8707822.jpeg?cs=tinysrgb&w=940' },
  { title: 'Pomidor (saralangan, eksportbop)', description: '“Tomimaru Mucho” navi, har kuni 500 kg. Qutilarda.', price: 14000, category: 'vegetables', type: 'sell', quantity: 500, unit: 'kg', image: 'https://images.pexels.com/photos/7890188/pexels-photo-7890188.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Shaftoli, Buxoro navi', description: 'Shirin, suvli, qutilarda. Yetkazib berish bor.', price: 16500, category: 'fruits', type: 'sell', quantity: 1200, unit: 'kg', image: 'https://images.pexels.com/photos/17228685/pexels-photo-17228685.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Kaliyli o‘g‘it 500 kg', description: 'Sifatli, qoplarda. Sklad Toshkent viloyatida.', price: 5800000, category: 'fertilizer', type: 'sell', quantity: 500, unit: 'kg', image: 'https://images.pexels.com/photos/18778296/pexels-photo-18778296.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Sotib olaman: yog‘li qo‘ylar', description: 'Hisor yoki Jaydari zoti, 20 boshgacha kerak. Joyida pul beraman.', price: 5000000, category: 'livestock', type: 'buy', quantity: 20, unit: 'head', image: 'https://images.pexels.com/photos/8707822/pexels-photo-8707822.jpeg?cs=tinysrgb&w=940' },
  { title: 'Piyoz, 10 tonna', description: 'Saqlangan, quruq piyoz. Toza, navli.', price: 4500, category: 'vegetables', type: 'sell', quantity: 10000, unit: 'kg', image: 'https://images.pexels.com/photos/7890188/pexels-photo-7890188.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'Asal — tog‘ guli', description: 'Toza, tabiiy, oqartirilmagan. 1 kg dan 100 kg gacha.', price: 95000, category: 'dairy', type: 'sell', quantity: 100, unit: 'kg', image: 'https://images.pexels.com/photos/17228685/pexels-photo-17228685.jpeg?auto=compress&cs=tinysrgb&w=940' },
  { title: 'O‘rta yoshli buzoq, 3 bosh', description: 'Holshteyn zoti, sog‘lom. Yashash 8-9 oy.', price: 5500000, category: 'livestock', type: 'sell', quantity: 3, unit: 'head', image: 'https://images.pexels.com/photos/13011241/pexels-photo-13011241.jpeg?cs=tinysrgb&w=940' },
  { title: 'Bug‘doy urug‘i “Krasnodarskaya 99”', description: 'Sertifikatlangan, 1-reproduksiya. 1 tonna mavjud.', price: 6500, category: 'seeds', type: 'sell', quantity: 1000, unit: 'kg', image: 'https://images.pexels.com/photos/9298428/pexels-photo-9298428.jpeg?auto=compress&cs=tinysrgb&w=940' }
];

const NAMES = ['Akmal', 'Bobur', 'Dilshod', 'Eldor', 'Farrux', 'G‘ayrat', 'Husan', 'Islom', 'Jasur', 'Komil', 'Lazizbek', 'Murod', 'Nodir', 'Olim', 'Rustam', 'Sherzod', 'Temur', 'Ulug‘bek', 'Yusuf', 'Zafar'];

async function seedListings(db) {
  const col = db.collection('listings');
  await col.deleteMany({});
  const now = Date.now();
  const docs = MOCK_LISTINGS.map((m, i) => ({
    id: uuidv4(),
    title: m.title,
    description: m.description,
    price: m.price,
    currency: 'UZS',
    category: m.category,
    type: m.type,
    quantity: m.quantity,
    unit: m.unit,
    region: REGIONS[i % REGIONS.length],
    city: ['Markaz', 'Tuman', 'Shahar'][i % 3],
    contactName: NAMES[i % NAMES.length] + ' aka',
    contactPhone: '+998 ' + (90 + (i % 10)) + ' ' + (100 + i) + '-' + (10 + i) + '-' + ((i * 7) % 99).toString().padStart(2, '0'),
    imageUrl: m.image,
    views: Math.floor(Math.random() * 300) + 5,
    createdAt: new Date(now - i * 3600_000 - Math.random() * 86400_000)
  }));
  await col.insertMany(docs);
  return docs.length;
}

export async function GET(request, ctx) {
  try {
    const params = await ctx.params;
    const url = new URL(request.url);
    const segs = (params?.path || []);
    const db = await getDb();

    // Auto-seed on first request if empty
    const count = await db.collection('listings').countDocuments();
    if (count === 0) await seedListings(db);

    if (segs.length === 0) return json({ ok: true, name: 'Fermer API', version: '1.0.0' });

    // GET /api/listings
    if (segs[0] === 'listings' && segs.length === 1) {
      const category = url.searchParams.get('category');
      const region = url.searchParams.get('region');
      const type = url.searchParams.get('type');
      const search = url.searchParams.get('search');
      const sort = url.searchParams.get('sort') || 'newest';
      const limit = parseInt(url.searchParams.get('limit') || '100');
      const filter = {};
      if (category && category !== 'all') filter.category = category;
      if (region && region !== 'all') filter.region = region;
      if (type && type !== 'all') filter.type = type;
      if (search) filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
      const sortObj = sort === 'price_asc' ? { price: 1 } : sort === 'price_desc' ? { price: -1 } : { createdAt: -1 };
      const items = await db.collection('listings').find(filter, { projection: { _id: 0 } }).sort(sortObj).limit(limit).toArray();
      return json({ items, total: items.length });
    }

    // GET /api/listings/:id
    if (segs[0] === 'listings' && segs.length === 2) {
      const item = await db.collection('listings').findOneAndUpdate(
        { id: segs[1] },
        { $inc: { views: 1 } },
        { returnDocument: 'after', projection: { _id: 0 } }
      );
      if (!item) return json({ error: 'not found' }, 404);
      return json({ item });
    }

    // GET /api/stats
    if (segs[0] === 'stats') {
      const listings = await db.collection('listings').countDocuments();
      const regions = (await db.collection('listings').distinct('region')).length;
      const farmers = (await db.collection('listings').distinct('contactPhone')).length;
      return json({ listings, regions, farmers, deals: Math.floor(listings * 1.7) });
    }

    // GET /api/ai/messages/:sessionId
    if (segs[0] === 'ai' && segs[1] === 'messages' && segs[2]) {
      const msgs = await db.collection('ai_messages')
        .find({ sessionId: segs[2] }, { projection: { _id: 0 } })
        .sort({ createdAt: 1 }).toArray();
      return json({ messages: msgs });
    }

    return json({ error: 'route not found', path: segs }, 404);
  } catch (e) {
    console.error('GET error', e);
    return json({ error: e.message }, 500);
  }
}

export async function POST(request, ctx) {
  try {
    const params = await ctx.params;
    const segs = params?.path || [];
    const db = await getDb();
    const body = await request.json().catch(() => ({}));

    // POST /api/seed - reseed
    if (segs[0] === 'seed') {
      const n = await seedListings(db);
      return json({ ok: true, seeded: n });
    }

    // POST /api/listings
    if (segs[0] === 'listings' && segs.length === 1) {
      const required = ['title', 'price', 'category', 'region', 'contactName', 'contactPhone'];
      for (const f of required) {
        if (!body[f]) return json({ error: `Missing field: ${f}` }, 400);
      }
      const doc = {
        id: uuidv4(),
        title: String(body.title).slice(0, 200),
        description: String(body.description || '').slice(0, 2000),
        price: Number(body.price) || 0,
        currency: 'UZS',
        category: body.category,
        type: body.type === 'buy' ? 'buy' : 'sell',
        quantity: Number(body.quantity) || 1,
        unit: body.unit || 'piece',
        region: body.region,
        city: String(body.city || '').slice(0, 100),
        contactName: String(body.contactName).slice(0, 100),
        contactPhone: String(body.contactPhone).slice(0, 30),
        imageUrl: body.imageUrl || '',
        views: 0,
        createdAt: new Date()
      };
      await db.collection('listings').insertOne(doc);
      const { _id, ...clean } = doc;
      return json({ item: clean }, 201);
    }

    // POST /api/ai/chat -> body: { sessionId, message, lang }
    if (segs[0] === 'ai' && segs[1] === 'chat') {
      const sessionId = body.sessionId || uuidv4();
      const message = String(body.message || '').slice(0, 4000);
      const lang = ['uz','ru','en'].includes(body.lang) ? body.lang : 'uz';
      if (!message) return json({ error: 'message required' }, 400);

      // Save user message
      const userMsg = { id: uuidv4(), sessionId, role: 'user', content: message, lang, createdAt: new Date() };
      await db.collection('ai_messages').insertOne(userMsg);

      // Fetch history (last 12 turns)
      const history = await db.collection('ai_messages')
        .find({ sessionId }, { projection: { _id: 0, role: 1, content: 1 } })
        .sort({ createdAt: -1 }).limit(12).toArray();
      history.reverse();
      const llmMessages = history.map(m => ({ role: m.role, content: m.content }));

      let reply = '';
      try {
        reply = await callLLM(llmMessages, lang);
      } catch (e) {
        console.error('LLM error', e);
        return json({ error: 'AI service error', detail: e.message }, 502);
      }

      const aiMsg = { id: uuidv4(), sessionId, role: 'assistant', content: reply, lang, createdAt: new Date() };
      await db.collection('ai_messages').insertOne(aiMsg);

      return json({ sessionId, reply, userMessage: userMsg, aiMessage: aiMsg });
    }

    return json({ error: 'route not found', path: segs }, 404);
  } catch (e) {
    console.error('POST error', e);
    return json({ error: e.message }, 500);
  }
}

export async function DELETE(request, ctx) {
  try {
    const params = await ctx.params;
    const segs = params?.path || [];
    const db = await getDb();
    if (segs[0] === 'listings' && segs.length === 2) {
      const r = await db.collection('listings').deleteOne({ id: segs[1] });
      return json({ deleted: r.deletedCount });
    }
    if (segs[0] === 'ai' && segs[1] === 'session' && segs[2]) {
      await db.collection('ai_messages').deleteMany({ sessionId: segs[2] });
      return json({ ok: true });
    }
    return json({ error: 'route not found' }, 404);
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
