'use client'

import { approveGestore } from '@/app/actions'
import { useTransition } from 'react'

export default function ApproveButton({ userId, hallName }: { userId: string, hallName: string }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      onClick={() => startTransition(async () => {
        await approveGestore(userId, hallName)
      })}
      disabled={isPending}
      className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded shadow-sm disabled:opacity-50 text-sm whitespace-nowrap"
    >
      {isPending ? '...' : 'Approva Richiesta'}
    </button>
  )
}