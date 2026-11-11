import client from './client'

export async function purchaseItem(itemId) {
    const response = await client.post(`/shop/purchase/${itemId}`)
    return response.data.data
}

