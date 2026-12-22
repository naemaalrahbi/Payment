import { useEffect, useState } from "react"
import { Container, Spinner, Alert } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useSearchParams } from "react-router-dom"
import { verifyPaymentThunk } from "../features/orderSlice.jsx"
import { clearCart } from "../features/cartSlice.jsx"


export default function PaymentResult() {
    const [params] = useSearchParams()
    const orderId = params.get("order")
    const cancelled = params.get("cancelled") == "1"
    const email = useSelector((state) => state.user.currentUser.email)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [result, setResult] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        const check = async () => {
            const action = await dispatch(verifyPaymentThunk({ orderId, email, cancelled }))
            if (!verifyPaymentThunk.fulfilled.match(action)) {
                setError(action.payload)
                return
            }
            const { order } = action.payload
            if (order.isPaid && order.status != "Cancelled") {
                dispatch(clearCart())
                navigate("/confirmation", { replace: true })
                return
            }
            setResult(action.payload)
        }
        check()
    }, [dispatch, navigate, orderId, email, cancelled])

    if (!result && !error) {
        return <div className="text-center p-5"><Spinner /><p>Checking your payment...</p></div>
    }

    let text = error
    if (result) {
        if (result.order.isPaid) text = "We received your payment, but this order was cancelled. Contact the pharmacy for a refund."
        else if (result.order.status == "Cancelled") text = "Payment was not completed, so the order was cancelled. You have not been charged."
        else text = "Your payment is not confirmed yet."
    }

    return (
        <Container className="py-4" style={{ maxWidth: "600px" }}>
            <Alert color="warning">{text}</Alert>
            <div className="d-flex flex-wrap gap-2">
                {result?.payUrl && <a className="btn ovel-btn btn-pe" href={result.payUrl}>Pay now</a>}
                <button className="btn ovel-btn btn-pe-outline" onClick={() => navigate("/cart")}>Back to cart</button>
                <button className="btn ovel-btn btn-pe-outline" onClick={() => navigate("/orders")}>My orders</button>
            </div>
        </Container>
    )
}
