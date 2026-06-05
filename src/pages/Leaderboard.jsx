import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import { Trophy, Star, Award, ShieldAlert } from 'lucide-react';
import Avatar from '../components/Avatar';

const Leaderboard = () => {
  const { searchUsers } = useApp();
  const [rankedUsers, setRankedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      const all = await searchUsers();
      // Sort by rating desc, then reviewCount desc
      const sorted = all.sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      });
      setRankedUsers(sorted);
      setLoading(false);
    };

    fetchLeaderboard();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <Header />

      <div className="leaderboard-container">
        <div className="card" style={{ marginTop: '24px', padding: '32px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
            <div className="stat-icon pink" style={{ width: '48px', height: '48px' }}>
              <Trophy size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Campus Peer Leaderboard</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Top skill-sharing students ranked by feedback satisfaction and session volume.</p>
            </div>
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', padding: '24px' }}>Compiling leaderboards...</p>
          ) : rankedUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
              <ShieldAlert size={36} style={{ opacity: 0.3, marginBottom: '8px' }} />
              <p>No learners found on the campus registry yet.</p>
            </div>
          ) : (
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>Skills Shared</th>
                  <th>Rating</th>
                  <th>Swaps</th>
                </tr>
              </thead>
              <tbody>
                {rankedUsers.map((item, index) => (
                  <tr key={item._id}>
                    <td className={`leaderboard-rank rank-${index + 1}`}>
                      {index + 1}
                    </td>
                    <td>
                      <div className="leaderboard-user">
                        <Avatar 
                          src={item.avatar} 
                          border={item.avatarBorder} 
                          size={40} 
                          className="leaderboard-user-avatar" 
                        />
                        <div>
                          <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{item.name}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.title}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="skill-tags">
                        {item.teaches?.slice(0, 2).map(s => (
                          <span key={s} className="skill-tag teach" style={{ fontSize: '0.65rem' }}>{s}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem', fontWeight: 700 }}>
                        <Star size={14} fill="var(--warning)" color="var(--warning)" />
                        {item.rating?.toFixed(1) || '5.0'}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {item.reviewCount || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
