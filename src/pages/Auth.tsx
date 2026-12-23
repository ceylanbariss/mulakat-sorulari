import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthForm } from '../components/ui/premium-auth'
import { OdaTuvali } from '../components/oda/OdaTuvali'
import { useAuthStore } from '../store/useAuthStore'

const ODA = { soru: 'Bize biraz kendinden bahseder misin?', cevap: '', dosyalar: [] }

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
        <div className="iki-yan__oda"><OdaTuvali icerik={ODA} ilerleme={0.05} className="oda__tuval" /></div>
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
