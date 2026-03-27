/**
 * Layout.jsx
 *
 * Shared shell rendered around every page.
 * Contains:
 *  - <Sidebar>  — fixed left navigation (64 = w-64)
 *  - <TopBar>   — sticky top header
 *  - <Outlet>   — React Router slot where the active page renders
 *
 * Both Sidebar and TopBar are defined in their own files; Layout simply
 * composes them and handles the main content offset.
 */

// import { Outlet } from 'react-router-dom'
// import Sidebar from './Sidebar_new'
// import TopBar from './TopBar'

// export default function Layout() {
//   return (
//     <div className="bg-surface font-body text-on-background antialiased selection:bg-primary/20 min-h-screen">
//       <Sidebar />
//       <div className=" flex flex-col">
//         <TopBar />
//         {/* Page content — padded so it clears the sticky TopBar (h-16) */}
//         <main className="flex-1 pt-16">
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   )
// }

import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar_new';
import TopBar from './TopBar';

export default function Layout({ children }) {
  return (
   <div className="bg-surface font-body text-on-background antialiased selection:bg-primary/20 min-h-screen">
      <Sidebar />
      {/* Right-side content — margin-left matches sidebar width */}
      <div className=" flex flex-col ml-64 ">
        <TopBar />
        <main className="flex-1 pt-16 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

// ./components/Layout.jsx
// export default function Layout({ children }) {
//   return (
//     <div className="min-h-screen flex flex-col">
//       <header className="bg-indigo-600 text-white p-4 font-bold">Header</header>
//       <main className="flex-1 p-6">{children}</main>
//       <fo oter className="bg-gray-200 text-center p-4">Footer</footer>
//     </div>
//   );
// }