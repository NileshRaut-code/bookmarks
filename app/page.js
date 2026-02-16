'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

export default function Home() {
  const [bookmarks, setBookmarks] = useState([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)
      setLoading(false)
      fetchBookmarks(user.id)
      subscribeToRealtime(user.id)
    }
    getUser()

    return () => {
      supabase.channel('realtime bookmarks').unsubscribe()
    }
  }, [])

  const fetchBookmarks = async (userId) => {
    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) setBookmarks(data)
  }

  const subscribeToRealtime = (userId) => {
    supabase
      .channel('realtime bookmarks')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'bookmarks',
        filter: `user_id=eq.${userId}`
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setBookmarks((prev) => {
            if (prev.find(b => b.id === payload.new.id)) return prev
            return [payload.new, ...prev]
          })
        } else if (payload.eventType === 'DELETE') {
          setBookmarks((prev) => prev.filter(b => b.id !== payload.old.id))
        }
      })
      .subscribe()
  }

  const addBookmark = async (e) => {
    e.preventDefault()
    if (!title || !url) return

    setIsAdding(true)
    const { data } = await supabase.from('bookmarks').insert({
      title,
      url,
      user_id: user.id
    }).select()

    if (data) {
      setBookmarks((prev) => [data[0], ...prev])
      setTitle('')
      setUrl('')
    }
    setIsAdding(false)
  }

  const deleteBookmark = async (id) => {
    setBookmarks((prev) => prev.filter(b => b.id !== id))
    await supabase.from('bookmarks').delete().eq('id', id)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.refresh()
  }

  if (loading) return null

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Proper Dark Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-20 shadow-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-indigo-500 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
              </svg>
            </div>
            <h1 className="text-lg font-bold text-white tracking-wide">Smart Bookmarks</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-xs text-slate-400">Signed in as</span>
              <span className="text-sm font-medium text-white">{user?.email?.split('@')[0]}</span>
            </div>
            <div className="h-8 w-px bg-slate-700 hidden sm:block"></div>
            <button
              onClick={handleLogout}
              className="text-sm text-slate-300 hover:text-white font-medium px-4 py-2 rounded-md hover:bg-slate-800 transition-all duration-200 border border-slate-700 hover:border-slate-600"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Add Bookmark Form */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-24">
              <h2 className="text-lg font-bold text-slate-800 mb-1">Add New</h2>
              <p className="text-sm text-slate-500 mb-6">Save a new URL to your collection.</p>

              <form onSubmit={addBookmark} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="title" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider pl-0.5">Title</label>
                  <input
                    id="title"
                    type="text"
                    placeholder="e.g. Design Inspiration"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-lg border-slate-200 bg-slate-50 border p-2.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400 text-slate-900"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="url" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider pl-0.5">URL</label>
                  <input
                    id="url"
                    type="url"
                    placeholder="https://..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full rounded-lg border-slate-200 bg-slate-50 border p-2.5 text-sm focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400 text-slate-900"
                    required
                  />
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isAdding}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-indigo-100 shadow-lg hover:shadow-xl transition-all duration-200 flex justify-center items-center gap-2"
                  >
                    {isAdding ? 'Adding...' : 'Save Bookmark'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: List */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-4 pl-1">
              <h3 className="text-lg font-bold text-slate-800">Your Collection</h3>
              <span className="bg-slate-200 text-slate-600 px-2.5 py-0.5 rounded-full text-xs font-bold">{bookmarks.length}</span>
            </div>

            <div className="space-y-3">
              {bookmarks.map((bookmark) => (
                <div
                  key={bookmark.id}
                  className="group bg-white rounded-xl border border-slate-200 p-5 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-50/50 transition-all duration-200 flex items-start justify-between gap-4 relative overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-base font-semibold text-slate-900 truncate mb-1">
                      {bookmark.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-slate-400">
                        <path fillRule="evenodd" d="M12.577 4.878a.75.75 0 01.919-.53l4.78 1.281a.75.75 0 01.531.919l-1.281 4.78a.75.75 0 01-1.449-.387l.81-3.022a19.407 19.407 0 00-5.594 5.203.75.75 0 01-1.139.093L7 10.06l-4.72 4.72a.75.75 0 01-1.06-1.061l5.25-5.25a.75.75 0 011.06 0l3.074 3.073a20.923 20.923 0 015.545-4.931l-3.022-.81a.75.75 0 01-.53-.919z" clipRule="evenodd" />
                      </svg>

                      <a
                        href={bookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-slate-500 hover:text-indigo-600 hover:underline truncate transition-colors font-medium"
                      >
                        {bookmark.url}
                      </a>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteBookmark(bookmark.id)}
                    className="text-slate-300 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              ))}

              {bookmarks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
                  <div className="p-3 bg-slate-50 rounded-full mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                    </svg>
                  </div>
                  <p className="text-slate-900 font-semibold mb-1">No bookmarks yet</p>
                  <p className="text-slate-500 text-sm">Add your first link from the panel on the left.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
