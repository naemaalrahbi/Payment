// Thawani Checkout (https://thawani.om). The secret key stays on the server.
// Settings are read on each call, so dotenv has already loaded them.
const host = () => process.env.THAWANI_URL || "https://uatcheckout.thawani.om"

export const thawaniReady = () => Boolean(process.env.THAWANI_SECRET_KEY && process.env.THAWANI_PUBLISHABLE_KEY)

export const toBaisa = (omr) => Math.round(omr * 1000)

export const payUrl = (sessionId) =>
    `${host()}/pay/${sessionId}?key=${process.env.THAWANI_PUBLISHABLE_KEY}`

const call = async (path, options = {}) => {
    const response = await fetch(host() + "/api/v1" + path, {
        ...options,
        headers: { "Content-Type": "application/json", "thawani-api-key": process.env.THAWANI_SECRET_KEY },
        signal: AbortSignal.timeout(15000)
    })
    const body = await response.json().catch(() => null)
    if (!response.ok || !body?.success) {
        throw new Error(`Thawani ${response.status}: ${JSON.stringify(body)}`)
    }
    return body.data
}

export const createSession = (order, clientUrl) => {
    const products = order.items.map((item) => ({
        name: item.productName.slice(0, 40),
        quantity: item.qty,
        unit_amount: toBaisa(item.price)
    }))
    products.push({ name: "Delivery fee", quantity: 1, unit_amount: toBaisa(order.deliveryFee) })
    const back = `${clientUrl}/payment-result?order=${order._id}`
    return call("/checkout/session", {
        method: "POST",
        body: JSON.stringify({
            client_reference_id: order.orderNo,
            mode: "payment",
            products: products,
            success_url: back,
            cancel_url: back + "&cancelled=1",
            metadata: { "order id": order.orderNo }
        })
    })
}

export const getSession = (sessionId) => call("/checkout/session/" + encodeURIComponent(sessionId))
