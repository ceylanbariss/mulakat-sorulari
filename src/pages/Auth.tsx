import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthForm } from '../components/ui/premium-auth'
import { Foto } from '../components/gorsel/Foto'
import { useAuthStore } from '../store/useAuthStore'

export function Auth() {
  const navigate = useNavigate()
  const { user, loading } = useAuthStore()

  useEffect(() => {
    if (!loading && user) {
      navigate('/', { replace: true })
    }
  }, [user, loading, navigate])

  if (loading) return null

  return (
    <div className="kap sayfa">
      <div className="iki-yan">
        <div className="iki-yan__oda"><Foto ad="sandalye" sizes="(min-width: 940px) 50vw, 1px" /></div>
        <div className="iki-yan__form">
          <AuthForm
            onSuccess={() => {
              setTimeout(() => navigate('/', { replace: true }), 800)
            }}
          />
        </div>
      </div>
    </div>
  )
}
