import React from 'react'

export default function Footer() {
  return (
    <footer className="w-full mt-auto py-6 px-4 md:px-8 border-t border-slate-200/50 glass-panel">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
        <div>
          <p className="font-medium text-slate-600">
            Copyright &copy; 202500272 <span className="font-semibold text-brand-blue">김병민</span>. All rights reserved.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-6">
          <a
            href="https://www.inu.ac.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-blue transition-colors duration-200 font-medium"
          >
            인천대학교 홈페이지
          </a>
          <a
            href="https://portal.inu.ac.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-blue transition-colors duration-200 font-medium"
          >
            INU 포털
          </a>
          <a
            href="https://cyber.inu.ac.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-blue transition-colors duration-200 font-medium"
          >
            이러닝
          </a>
        </div>
      </div>
    </footer>
  )
}
