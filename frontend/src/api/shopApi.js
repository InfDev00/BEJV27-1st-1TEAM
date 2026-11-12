import client from './client'

export async function getShopItems() {
    const response = await client.get(`/shop/items`);
    return response.data?.data ?? response.data;
}

export async function getShopItem(itemId) {
    const response = await client.get(`/shop/items/${itemId}`);
    return response.data?.data ?? response.data;
}

export async function getShopCategories() {
    const response = await client.get('/shop/categories');
    return response.data?.data ?? response.data;
}

export async function purchaseItem(itemId) {
    const response = await client.post(`/shop/purchase/${itemId}`)
    return response.data.data
}
