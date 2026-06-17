import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import api from '../utils/api'
import useAuthStore from '../store/authStore'

const UserProfile = () => {
  const { id } = useParams()
  const [profile, setProfile] = useState(null)
  const [clothes, setClothes] = useState([])
  const [isFollowed, setIsFollowed] = useState(false)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`/api/users/${id}`)
      setProfile(res.data)
    } catch (e) {
      alert('用户不存在')
      navigate('/')
    }
  }

  const fetchClothes = async () => {
    try {
      const res = await axios.get(`/api/users/${id}/clothes`, { params: { limit: 50 } })
      setClothes(res.data.list)
    } catch (e) {
      console.error(e)
    }
  }

  const fetchFollowStatus = async () => {
    if (!user || user.id === parseInt(id)) return
    try {
      const res = await api.get(`/api/follow/status/${id}`)
      setIsFollowed(res.data.followed)
    } catch (e) {
      console.error(e)
    }
  }

  const handleFollow = async () => {
    if (!user) { navigate('/login'); return }
    try {
      const res = await api.post('/api/follow', { user_id: parseInt(id) })
      setIsFollowed(res.data.followed)
      fetchProfile()
    } catch (e) {
      alert(e.response?.data?.error || '操作失败')
    }
  }

  useEffect(() => {
    fetchProfile()
    fetchClothes()
    fetchFollowStatus()
    setLoading(false)
  }, [id, user])

  if (loading || !profile) {
    return <div style={{ textAlign: 'center', padding: '100px', color: '#999' }}>加载中...</div>
  }

  const isSelf = user && user.id === parseInt(id)

  return (
    <div style={{
      maxWidth: '1000px',
      margin: '32px auto',
      padding: '0 24px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '32px',
        marginBottom: '20px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        display: 'flex',
        alignItems: 'center',
        gap: '24px'
      }}>
        <div style={{
          width: '96px',
          height: '96px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '40px',
          flexShrink: 0
        }}>
          {profile.nickname?.[0] || profile.username?.[0] || '?'}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '24px', marginBottom: '4px' }}>{profile.nickname || profile.username}</h2>
          <p style={{ color: '#999', fontSize: '14px', marginBottom: '8px' }}>@{profile.username}</p>
          {profile.bio && <p style={{ color: '#666', fontSize: '14px', marginBottom: '12px' }}>{profile.bio}</p>}
          <div style={{ display: 'flex', gap: '24px' }}>
            <span style={{ color: '#666', fontSize: '14px' }}><strong>{profile.followingCount}</strong> 关注</span>
            <span style={{ color: '#666', fontSize: '14px' }}><strong>{profile.followerCount}</strong> 粉丝</span>
            <span style={{ color: '#666', fontSize: '14px' }}><strong>{profile.clothesCount}</strong> 件衣物</span>
          </div>
        </div>
        {!isSelf && (
          <button
            onClick={handleFollow}
            style={{
              padding: '10px 28px',
              background: isFollowed ? '#f5f5f5' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: isFollowed ? '#666' : 'white',
              border: isFollowed ? '1px solid #ddd' : 'none',
              borderRadius: '24px',
              fontSize: '15px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            {isFollowed ? '已关注' : '+ 关注'}
          </button>
        )}
        {isSelf && (
          <Link to="/profile" style={{
            padding: '10px 28px',
            background: '#f5f5f5',
            color: '#666',
            borderRadius: '24px',
            fontSize: '15px',
            textDecoration: 'none',
            border: '1px solid #ddd'
          }}>
            编辑资料
          </Link>
        )}
      </div>

      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
      }}>
        <h3 style={{ fontSize: '16px', marginBottom: '20px' }}>
          {isSelf ? '我' : profile.nickname || profile.username}的闲置衣物
        </h3>
        {clothes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>👕</div>
            <p>还没有发布的衣物</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {clothes.map(item => (
              <Link to={`/clothes/${item.id}`} key={item.id} style={{
                borderRadius: '8px',
                overflow: 'hidden',
                border: '1px solid #f0f0f0',
                display: 'block',
                textDecoration: 'none'
              }}>
                <div style={{ width: '100%', aspectRatio: '3/4', overflow: 'hidden', background: '#f5f5f5' }}>
                  {item.images && item.images.length > 0 ? (
                    <img src={item.images[0]} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc' }}>
                      暂无图片
                    </div>
                  )}
                </div>
                <div style={{ padding: '10px' }}>
                  <p style={{
                    fontSize: '13px',
                    color: '#333',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>{item.title}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                    <span style={{
                      fontSize: '12px',
                      color: '#667eea',
                      background: 'rgba(102, 126, 234, 0.1)',
                      padding: '2px 6px',
                      borderRadius: '8px'
                    }}>{item.category}</span>
                    <span style={{ fontSize: '12px', color: '#999' }}>{item.condition}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default UserProfile
