'use client'

import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import WishBox from '@/lib/WishBox.json'
import { contractAddress } from '@/lib/constants'

export default function Home() {
  const [account, setAccount] = useState('')
  const [contract, setContract] = useState<ethers.Contract | null>(null)
  const [wishes, setWishes] = useState<string[]>([])
  const [newWish, setNewWish] = useState('')

  useEffect(() => {
    connectWallet()
  }, [])

  async function connectWallet() {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert('MetaMask를 설치해주세요!')
      return
    }

    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const address = await signer.getAddress()
    setAccount(address)

    const contractInstance = new ethers.Contract(
      contractAddress,
      WishBox,
      signer
    )
    setContract(contractInstance)

    const data = await contractInstance.getWishes()
    setWishes(data)
  }

  async function addWish() {
    if (!newWish || !contract) return

    const tx = await contract.addWish(newWish)
    await tx.wait()

    const updated = await contract.getWishes()
    setWishes(updated)
    setNewWish('')
  }

  return (
    <div className="font-sans min-h-screen p-8 sm:p-20 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🎁 Wish Box</h1>
      <h1 className="text-2xl font-bold mb-6">92313415 안지영</h1>

      <section className="mb-6 p-4 border rounded-md">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm text-gray-500">계정</div>
            <div className="font-mono break-all">
              {account ?? '연결되지 않음'}
            </div>
          </div>
        </div>
      </section>

      <section className="mb-6 p-4 border rounded-md">
        <div className="mb-3">
          <label className="block text-sm text-gray-500 mb-1">소원 빌기</label>
          <input
            value={newWish}
            onChange={(e) => setNewWish(e.target.value)}
            placeholder="소원을 입력하세요..."
            className="w-full border rounded-md px-3 py-2"
          />
          <div className="flex gap-3">
            <button
              onClick={addWish}
              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
            >
              소원 추가
            </button>
          </div>
        </div>
      </section>

      <section className="mb-6 p-4 border rounded-md">
        <div className="mb-3">
          <div className="text-sm text-gray-500 mb-1">소원 목록</div>
          <ul className="space-y-2">
            {wishes.length === 0 ? (
              <li className="border rounded p-2 bg-white shadow-sm text-center text-gray-400">
                아직 소원이 없어요.
              </li>
            ) : (
              wishes.map((wish, i) => (
                <li
                  key={i}
                  className="border rounded p-2 bg-white shadow-sm text-gray-600 text-center break-all font-mono"
                >
                  {wish}
                </li>
              ))
            )}
          </ul>
        </div>
      </section>
    </div>
  )
}
