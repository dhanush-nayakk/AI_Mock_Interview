import React from 'react'
import Header from './_components/Header'
import { Toaster } from 'sonner'

const DashboardLayout = ({ children }) => {
  return (
    <div className='min-h-dvh'>
      <Header />
      <main className='px-5 pb-24 md:px-10 xl:px-16'>
        {children}
      </main>
      <Toaster
        position='bottom-center'
        toastOptions={{
          style: {
            background: 'var(--ink)',
            color: '#fff',
            border: 'none',
            fontFamily: 'var(--font-public-sans)',
          },
        }}
      />
    </div>
  )
}

export default DashboardLayout
