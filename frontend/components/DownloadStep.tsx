'use client'

import { useState } from 'react'
import { contractApi } from '@/lib/api'

interface DownloadInfo {
  id: string
  name: string
  download_id: string
}

interface DownloadStepProps {
  // Documento principal (compatibilidade com versões antigas)
  documentId: string
  onReset: () => void
  // Lista de documentos retornados pelo backend (quando disponível)
  documents?: DownloadInfo[]
}

export default function DownloadStep({ documentId, onReset, documents }: DownloadStepProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const docsToShow = documents && documents.length > 0
    ? documents
    : [{ id: 'quadro_resumo', name: 'Quadro Resumo', download_id: documentId }]

  const handleDownload = async (downloadId: string, filenamePrefix: string, format: 'pdf' | 'docx') => {
    try {
      const loadingKey = `${downloadId}_${format}`
      setDownloadingId(loadingKey)
      console.log(`[DOWNLOAD] Iniciando download de: ${downloadId}`)
      
      const response = await contractApi.downloadContract(downloadId, format)
      console.log(`[DOWNLOAD] Resposta recebida:`, response.status, response.headers)
      
      const mimeType = format === 'docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/pdf'
      const blob = new Blob([response.data], { type: mimeType })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${filenamePrefix}_${downloadId.slice(0, 8)}.${format}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      console.log(`[DOWNLOAD] Download concluído com sucesso`)
      
    } catch (error: any) {
      console.error('[DOWNLOAD] Erro ao baixar:', error)
      console.error('[DOWNLOAD] Status:', error.response?.status)
      console.error('[DOWNLOAD] Dados:', error.response?.data)
      console.error('[DOWNLOAD] Download ID usado:', downloadId)
      alert(`Erro ao baixar o arquivo. Tente novamente.\n\nDetalhes: ${error.response?.data?.detail || error.message}`)
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="text-center py-8">
      <div className="mb-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-primary-600 mb-2">
          Contrato Gerado com Sucesso!
        </h2>
        <p className="text-subtitle">
              Seus documentos estão prontos para download em PDF ou Word.
        </p>
      </div>

      <div className="space-y-4">
        {docsToShow.map((doc) => (
          <div key={doc.download_id} className="w-full max-w-md mx-auto border border-gray-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-700 mb-3">{doc.name}</p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => handleDownload(doc.download_id, doc.id, 'pdf')}
                disabled={downloadingId !== null}
                className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 disabled:bg-gray-400 transition-colors text-sm"
              >
                {downloadingId === `${doc.download_id}_pdf` ? 'Baixando PDF...' : 'Baixar PDF'}
              </button>
              <button
                onClick={() => handleDownload(doc.download_id, doc.id, 'docx')}
                disabled={downloadingId !== null}
                className="bg-white border border-primary-600 text-primary-600 py-2 px-4 rounded-lg hover:bg-primary-50 disabled:bg-gray-100 disabled:border-gray-300 disabled:text-gray-400 transition-colors text-sm"
              >
                {downloadingId === `${doc.download_id}_docx` ? 'Baixando Word...' : 'Baixar Word'}
              </button>
            </div>
          </div>
        ))}

        <button
          onClick={onReset}
          className="w-full max-w-xs mx-auto bg-gray-200 text-gray-700 py-3 px-6 rounded-lg 
                     hover:bg-gray-300 transition-colors"
        >
          Gerar Novo Contrato
        </button>
      </div>

      <p className="mt-6 text-sm text-gray-500">
        PDF e DOCX ficam disponiveis para cada documento gerado.
      </p>
    </div>
  )
}
