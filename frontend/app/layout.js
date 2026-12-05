import './globals.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
export const metadata={title:{default:'Penacity | Cybersecurity & Mission Defense',template:'%s | Penacity'},description:'Veteran-owned cybersecurity services focused on assessment, monitoring and active defense.',icons:{icon:[{url:'/penacity-favicon-v2.ico',type:'image/x-icon'}]}}
export default function RootLayout({children}){return <html lang="en"><body className="min-h-screen flex flex-col pb-16 sm:pb-12"><a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-orange-500 focus:p-3">Skip to content</a><Header/><main id="main" className="flex-1">{children}</main><Footer/></body></html>}
