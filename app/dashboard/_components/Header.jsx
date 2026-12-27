"use client"
import { UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Wordmark } from '@/components/Brand'

const links = [
    { href: '/dashboard', label: 'Interviews' },
    { href: '/dashboard/howitworks', label: 'How it works' },
    { href: '/dashboard/features', label: 'Features' },
    { href: '/dashboard/upgrade', label: 'Plans' },
]

const isActive = (path, href) =>
    href === '/dashboard'
        ? path === '/dashboard' || path.startsWith('/dashboard/interview')
        : path.startsWith(href)

const Header = () => {
    const path = usePathname()
    const [isOpen, setIsOpen] = useState(false)

    // close the menu after navigating
    useEffect(() => setIsOpen(false), [path])

    useEffect(() => {
        if (!isOpen) return
        const onKey = (e) => e.key === 'Escape' && setIsOpen(false)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [isOpen])

    return (
        <>
            <header className='sticky top-0 z-40 border-b border-border bg-desk/90 backdrop-blur'>
                <div className='flex h-16 items-center justify-between gap-6 page-gutter'>
                    <Wordmark />

                    <nav aria-label='Main' className='hidden md:block'>
                        <ul className='flex items-center gap-7 text-[0.95rem]'>
                            {links.map(({ href, label }) => {
                                const active = isActive(path, href)
                                return (
                                    <li key={href}>
                                        <Link
                                            href={href}
                                            aria-current={active ? 'page' : undefined}
                                            className={`relative rounded-sm py-1 transition-colors hover:text-ink ${active
                                                ? 'font-semibold text-ink after:absolute after:inset-x-0 after:-bottom-[1.3rem] after:h-[2px] after:bg-rule-red'
                                                : 'text-graphite'
                                                }`}
                                        >
                                            {label}
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </nav>

                    <div className='flex items-center gap-3'>
                        <UserButton />
                        <button
                            type='button'
                            className='grid size-10 place-items-center rounded-md hover:bg-secondary md:hidden'
                            aria-label='Open menu'
                            aria-expanded={isOpen}
                            aria-controls='mobile-menu'
                            onClick={() => setIsOpen(true)}
                        >
                            <Menu className='size-5' />
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile drawer: kept outside the header, whose backdrop blur would trap fixed children */}
            <div
                className={`fixed inset-0 z-50 bg-ink/40 transition-opacity md:hidden ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                onClick={() => setIsOpen(false)}
                aria-hidden='true'
            />
            <div
                id='mobile-menu'
                role='dialog'
                aria-modal='true'
                aria-label='Menu'
                inert={!isOpen}
                className={`fixed inset-y-0 right-0 z-50 flex w-[min(20rem,85vw)] flex-col bg-paper shadow-xl transition-transform duration-300 md:hidden ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                <div className='flex h-16 items-center justify-end border-b border-rule-red px-4'>
                    <button
                        type='button'
                        className='grid size-10 place-items-center rounded-md hover:bg-secondary'
                        aria-label='Close menu'
                        onClick={() => setIsOpen(false)}
                    >
                        <X className='size-5' />
                    </button>
                </div>
                <ul className='px-6'>
                    {links.map(({ href, label }) => {
                        const active = isActive(path, href)
                        return (
                            <li key={href} className='border-b border-rule-blue'>
                                <Link
                                    href={href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`block py-4 font-display text-xl ${active ? 'font-semibold text-ink' : 'text-graphite'}`}
                                >
                                    {label}
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </>
    )
}

export default Header
