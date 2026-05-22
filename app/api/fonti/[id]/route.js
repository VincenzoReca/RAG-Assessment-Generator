import { NextResponse } from 'next/server'
import { deleteSourceById, createSourceForChat, listSourcesByChatId } from '../../_utils/sourceRequests.js'
import { getAuthorizedChat, getAuthorizedSource } from '../../_utils/authorizeOwnership.js'
import { handleApiError } from '../../_utils/handleApiError.js'

export async function GET(req, { params }) {
  try {
    const { id } = await params
    if (!id) return NextResponse.json({ error: "id mancante" }, { status: 400 })
    const authorized = getAuthorizedChat(req, Number(id), 'chat non trovata')
    if (authorized.error) return authorized.error

    const fonti = listSourcesByChatId(id)
    return NextResponse.json({ success: true, data: fonti })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req, { params }) {
  try {
    const { id } = await params
    const formData = await req.formData()
    const tipo = formData.get('tipo')

    if (!id || !tipo) return NextResponse.json({ error: "dati mancanti" }, { status: 400 })
    const authorized = getAuthorizedChat(req, Number(id), 'chat non trovata')
    if (authorized.error) return authorized.error

    const idFonte = await createSourceForChat(id, formData)

    return NextResponse.json({ success: true, idFonte })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params
    const { searchParams } = new URL(req.url)
    const idFonte = searchParams.get('idFonte')

    if (!id || !idFonte) return NextResponse.json({ error: "parametri mancanti" }, { status: 400 })
    const authorizedChat = getAuthorizedChat(req, Number(id), 'chat non trovata')
    if (authorizedChat.error) return authorizedChat.error
    const authorizedSource = getAuthorizedSource(req, Number(idFonte), 'fonte non trovata')
    if (authorizedSource.error) return authorizedSource.error
    if (Number(authorizedSource.source.IDChat) !== Number(id)) {
      return NextResponse.json({ error: "fonte non trovata" }, { status: 404 })
    }

    await deleteSourceById(idFonte)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
