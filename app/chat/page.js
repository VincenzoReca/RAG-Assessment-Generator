'use client'
import { useState } from 'react'
import ParticlesBackgroud from '../../Frontend/components/ui/ParticlesBackgroud'
import ChatLayout from '../../Frontend/components/chat/ChatLayout'
import TopBanner from '../../Frontend/components/chat/TopBanner'
import LeftSidebar from '../../Frontend/components/chat/LeftSidebar'
import RightSidebar from '../../Frontend/components/chat/RightSidebar'
import MessageInput from '../../Frontend/components/chat/MessageInput'
import ChatArea from '../../Frontend/components/chat/ChatArea'
import NewChatModal from '../../Frontend/components/chat/NewChatModal'
import { useChatLogic } from '../../Frontend/hooks/UseChatLogic'
import { useActiveChatSelection } from '../../Frontend/hooks/useActiveChatSelection'
import { useChatManager } from '../../Frontend/hooks/useChatManager'

export default function ChatPage() {
  const { activeChatId, setActiveChatId } = useActiveChatSelection()
  const [selectedSources, setSelectedSources] = useState([])
  const [isCreateChatModalOpen, setIsCreateChatModalOpen] = useState(false)
  const [pendingFirstMessage, setPendingFirstMessage] = useState(null)
  const [pendingCreateChatAction, setPendingCreateChatAction] = useState(null)
  const [shouldAutoUploadAfterChatCreation, setShouldAutoUploadAfterChatCreation] = useState(false)

  const chatManager = useChatManager()
  const { messages, isLoading, messagesEndRef, sendMessage, sendMessageToChat } = useChatLogic(activeChatId)

  const openCreateChatModal = async () => {
    try {
      await chatManager.fetchChats()
    } finally {
      setIsCreateChatModalOpen(true)
    }
  }

  const refreshChatListIfNeeded = async (result) => {
    if (result?.chatTitleUpdated) {
      await chatManager.fetchChats()
    }
  }

  const handleSendMessage = async (text) => {
    if (!activeChatId) {
      setPendingFirstMessage(text)
      setPendingCreateChatAction('message')
      await openCreateChatModal()
      return
    }

    const result = await sendMessage(text, selectedSources)
    await refreshChatListIfNeeded(result)
  }

  const handleCreateChatConfirmation = async (companyName) => {
    const newChatId = await chatManager.handleCreateChat(companyName)
    if (!newChatId) return

    setIsCreateChatModalOpen(false)

    if (pendingCreateChatAction === 'upload-context') {
      setPendingCreateChatAction(null)
      setActiveChatId(newChatId)
      setShouldAutoUploadAfterChatCreation(true)
      return
    }

    if (!pendingFirstMessage) {
      setPendingCreateChatAction(null)
      setActiveChatId(newChatId)
      return
    }

    const firstMessage = pendingFirstMessage
    setPendingFirstMessage(null)
    setPendingCreateChatAction(null)

    const result = await sendMessageToChat(newChatId, firstMessage, selectedSources)
    setActiveChatId(newChatId)
    await refreshChatListIfNeeded(result)
  }

  const handleCloseCreateChatModal = () => {
    setIsCreateChatModalOpen(false)
    setPendingFirstMessage(null)
    setPendingCreateChatAction(null)
  }

  const handleRequireChatForTopBanner = async () => {
    setPendingCreateChatAction('upload-context')
    await openCreateChatModal()
  }

  return (
    <div className="relative min-h-screen bg-black">
      <ParticlesBackgroud density={30} maxDistance={150} opacityMultiplier={0.20} />

      <NewChatModal
        isOpen={isCreateChatModalOpen}
        onClose={handleCloseCreateChatModal}
        onConfirm={handleCreateChatConfirmation}
        existingCompanies={chatManager.existingCompanyNames}
      />

      <div className="relative z-10 h-screen">
        <ChatLayout
          topBanner={
            <TopBanner
              activeChatId={activeChatId}
              onSourcesChange={setSelectedSources}
              onRequireChat={handleRequireChatForTopBanner}
              shouldAutoUploadAfterChatCreation={shouldAutoUploadAfterChatCreation}
              onAutoUploadHandled={() => setShouldAutoUploadAfterChatCreation(false)}
            />
          }
          leftSidebar={
            <LeftSidebar
              activeChatId={activeChatId}
              onSelectChat={setActiveChatId}
              onOpenCreateChatModal={openCreateChatModal}
              chatManager={chatManager}
            />
          }
          rightSidebar={<RightSidebar activeChatId={activeChatId} selectedSourceIds={selectedSources} />}
        >
          <div className="flex flex-col h-full w-full">
            <ChatArea
              messages={messages}
              isLoading={isLoading}
              messagesEndRef={messagesEndRef}
              onSuggestionClick={handleSendMessage}
            />

            <div className="w-full pb-4">
              <MessageInput onSendMessage={handleSendMessage} />
            </div>
          </div>
        </ChatLayout>
      </div>
    </div>
  )
}
