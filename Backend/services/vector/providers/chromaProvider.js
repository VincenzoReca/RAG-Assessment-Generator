import { getCollection } from '../../../utils/chromaClient.js'

export async function queryChroma(queryVector, idChat, fontiSelezionate = null) {
    if (fontiSelezionate !== null && Array.isArray(fontiSelezionate) && fontiSelezionate.length === 0) {
        return []
    }

    const collection = await getCollection()

    let whereFilter = { "idChat": parseInt(idChat) }
    
    if (fontiSelezionate && fontiSelezionate.length > 0) {
        whereFilter = {
            "$and": [
                { "idChat": parseInt(idChat) },
                { "idFonte": { "$in": fontiSelezionate.map(id => parseInt(id)) } }
            ]
        }
    }

    const results = await collection.query({
        queryEmbeddings: [queryVector],
        nResults: 5,
        where: whereFilter
    })

    return results.documents[0] || []
}
