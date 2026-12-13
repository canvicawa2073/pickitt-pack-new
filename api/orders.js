const SHOP = process.env.SHOP_DOMAIN;
const TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;
const PIN = process.env.APP_PIN || '1234';

const SKUS = new Set("PM-901634,PM-901639,PM-901640,PM-901642,PM-901643,PM-901645,PM-901646,PM-901656,PM-901657,PM-901658,PM-901659,PM-901660,PM-901661,PM-901662,PM-901663,PM-901673,PM-901687,PM-901688,PM-901689,PM-901690,PM-901691,PM-901692,PM-901693,PM-901700,PM-901702,PM-901703,PM-901704,PM-901705,PM-901706,PM-901707,PM-901710,PM-901711,PM-901712,PM-901713,PM-901714,PM-901715,PM-901716,PM-901717,PM-901718,PM-901719,PM-901730,PM-901731,PM-901732,PM-901733,PM-901734,PM-901735,PM-901736,PM-901737,PM-901738,PM-901739,PM-901740,PM-901741,PM-901742,PM-901743,PM-901744,PM-901745,PM-901746,PM-901747,PM-901749,PM-901750,PM-901751,PM-901752,PM-901753,PM-901754,PM-901755,PM-901756,PM-901757,PM-901758,PM-901759,PM-901760,PM-901761,PM-901762,PM-901763,PM-901764,PM-901765,PM-901766,PM-901767,PM-901768,PM-901769,PM-901770,PM-901771,PM-901772,PM-901773,PM-901774,PM-901780,PM-901851,PM-901852,PM-901853,PM-901854,PM-901855,PM-901856,PM-901857,PM-901858,PM-901859,PM-901860,PM-901861,PM-901862,PM-901863,PM-901864,PM-901865,PM-901866,PM-901867,PM-901868,PM-901889,PM-901906,PM-901907,PM-901908,PM-901909,PM-901910,PM-901911,PM-901912,PM-901913,PM-901914,PM-901915,PM-901916,PM-901917,PM-901918,PM-901919,PM-901924,PM-901930,PM-901931,PM-901933,PM-901934,PM-901935,PM-901936,PM-901937,PM-901938,PM-901939,PM-901940,PM-901941,PM-901942,PM-901943,PM-901944,PM-901945,PM-901946,PM-901947,PM-901948,PM-901949,PM-901950,PM-901951,PM-901952,PM-901953,PM-901954,PM-901974,PM-901975,PM-901976,PM-901977,PM-901978,PM-901979,PM-901980,PM-901981,PM-901982,PM-901983,PM-901984,PM-901985,PM-901986,PM-901987,PM-901995,PM-901998,PM-902003,PM-902004,PM-902006,PM-902007,PM-902008,PM-902009,PM-902010,PM-902011,PM-902012,PM-902013,PM-902014,PM-902015,PM-902016,PM-902017,PM-902018,PM-902019,PM-902020,PM-902021,PM-902022,PM-902023,PM-902024,PM-902025,PM-902026,PM-902027,PM-902028,PM-902029,PM-902030,PM-902031,PM-902032,PM-902033,PM-902034,PM-902035,PM-902036,PM-902037,PM-902038,PM-902039,PM-902040,PM-902043,PM-902044,PM-902045,PM-902046,PM-902047,PM-902048,PM-902049,PM-902050,PM-902051,PM-902052,PM-902053,PM-902054,PM-902055,PM-902056,PM-902057,PM-902166,PM-902192,PM-902193,PM-902194,PM-902195,PM-902196,PM-902197,PM-902198,PM-902199,PM-902200,PM-902201,PM-902202,PM-902203,PM-902204,PM-902205,PM-902206,PM-902207,PM-902208,PM-902209,PM-902210,PM-902211,PM-902212,PM-902213,PM-902214,PM-902215,PM-902216,PM-902217,PM-902218,PM-902219,PM-902220,PM-902221,PM-902222,PM-902223,PM-902224,PM-902226,PM-902227,PM-902228,PM-902229,PM-902230,PM-902231,PM-902232,PM-902233,PM-902234,PM-902235,PM-902236,PM-902237,PM-902238,PM-902239,PM-902240,PM-902241,PM-902242,PM-902243,PM-902244,PM-902245,PM-902246,PM-902247,PM-902248,PM-902249,PM-902250,PM-902251,PM-902252,PM-902253,PM-902254,PM-902255,PM-902256,PM-902257,PM-902258,PM-902259,PM-902260,PM-902266,PM-902267,PM-902276,PM-902277,PM-902278,PM-902279,PM-902280,PM-902281".split(','));

const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };

async function gql(query) {
  const r = await fetch(`https://${SHOP}/admin/api/2024-01/graphql.json`, {
    method: 'POST', headers: H, body: JSON.stringify({ query })
  });
  return r.json();
}

async function getImage(sku) {
  try {
    const j = await gql(`{ productVariants(first: 5, query: "sku:${sku}") { edges { node { sku image { url } product { featuredImage { url } } } } } }`);
    const e = (j?.data?.productVariants?.edges || []).find(x => x.node.sku === sku);
    return e ? (e.node.image?.url || e.node.product?.featuredImage?.url || null) : null;
  } catch { return null; }
}

export default async function handler(req, res) {
  const pin = req.headers['x-app-pin'] || req.query.pin;
  if (pin !== PIN) return res.status(401).json({ error: 'Invalid PIN' });
  if (!TOKEN) return res.status(403).json({ error: 'Not connected' });

  try {
    const since = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
    const r = await fetch(`https://${SHOP}/admin/api/2024-01/orders.json?status=open&created_at_min=${since}&limit=250&fields=id,name,created_at,customer,line_items,total_price,financial_status,payment_gateway_names,tags`, { headers: H });
    if (r.status === 401 || r.status === 403) return res.status(403).json({ error: 'Token invalid' });
    if (!r.ok) throw new Error('Shopify HTTP ' + r.status);
    const data = await r.json();

    const need = new Set();
    for (const o of data.orders || [])
      for (const i of o.line_items || []) if (SKUS.has(i.sku)) need.add(i.sku);

    const img = {};
    await Promise.all([...need].map(async s => { img[s] = await getImage(s); }));

    const orders = (data.orders || []).map(o => {
      const items = (o.line_items || []).filter(i => SKUS.has(i.sku));
      if (!items.length) return null;
      const gw = (o.payment_gateway_names || []).join(', ').toLowerCase();
      const isCod = gw.includes('cod') || gw.includes('cash');
      return {
        id: o.id,
        name: o.name,
        created_at: o.created_at,
        customer: o.customer ? { first_name: o.customer.first_name, last_name: o.customer.last_name, phone: o.customer.phone } : null,
        total_price: o.total_price,
        financial_status: o.financial_status,
        tags: o.tags || '',
        payment_gateway: isCod ? 'cash on delivery' : gw,
        line_items: items.map(i => ({
          id: i.id, title: i.title, sku: i.sku, quantity: i.quantity,
          variant_title: i.variant_title, image: img[i.sku] || null
        }))
      };
    }).filter(Boolean);

    res.json({ orders });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
