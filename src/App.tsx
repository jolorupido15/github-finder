import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Router, Route, Switch } from 'wouter'
import { Toaster } from 'sonner'
import Home from './pages/home'
import Profile from './pages/profile'
import Compare from './pages/compare'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 1000 * 60 * 5,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/user/:username" component={Profile} />
          <Route path="/compare" component={Compare} />
        </Switch>
      </Router>
      <Toaster />
    </QueryClientProvider>
  )
}