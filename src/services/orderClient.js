import axios from "axios"

const API_GATEWAY = process.env.API_GATEWAY_URL

export const getOrderAmount = async (orderId) => {
  const res = await axios.get(
    `${API_GATEWAY}/api/v1/order/${orderId}/amount`,
    {timeout: 3000 }
    
  )

  return res.data.amount
}