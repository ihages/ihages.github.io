'use client'

import './style.css'
import React from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import * as mui from '@mui/material'
import {useTheme} from '@/utils/mui-theme'
import {useEffect, useState} from 'react'

export default function Breadcrumbs() {
  const currentPath = usePathname()
  const pathname = currentPath.replace('/', ' ').trimStart()
  const pathlist = pathname.split('/')
  const [documentTitle, setDocumentTitle] = useState('')

  useEffect(() => {
    setDocumentTitle(document.title)
  }, [currentPath])

  return (
    <mui.ThemeProvider theme={useTheme()}>
      <mui.Breadcrumbs
        aria-label="breadcrumb"
        separator="&#9733;"
        className="custom-breadcrumbs"
      >
        <mui.Link href="" underline="hover" color="inherit">
          Home
        </mui.Link>
        {pathlist.map((crumb, index) => {
          const fullPath = '/' + pathlist.slice(0, index + 1).join('/')

          return (
            <mui.Link
              key={crumb}
              component={Link}
              href={fullPath}
              underline="hover"
              color={index !== pathlist.length - 1 ? 'inherit' : 'text.primary'}
              sx={{textTransform: 'capitalize'}}
            >
              {index === pathlist.length - 1 &&
              /^\/blog\/[^/]+$/.test(currentPath) &&
              documentTitle
                ? documentTitle
                : crumb
                    .replace(/-/g, ' ')
                    .replace(/\b\w/g, (char) => char.toUpperCase())}
            </mui.Link>
          )
        })}
      </mui.Breadcrumbs>
    </mui.ThemeProvider>
  )
}
