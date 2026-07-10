import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import EmptyState from '../components/EmptyState'
import { formatDate } from '../lib/validators'

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchLogs() {
      setLoading(true)

      const { data, error } = await supabase
        .from('audit_logs')
        .select('*, profiles(full_name, role)')
        .order('created_at', { ascending: false })
        .limit(100)

      if (!error) setLogs(data || [])

      setLoading(false)
    }

    fetchLogs()
  }, [])


  function getActionStyle(action) {
    const value = action?.toLowerCase()

    if (value?.includes('login')) {
      return {
        bg: '#dcfce7',
        color: '#15803d'
      }
    }

    if (value?.includes('logout')) {
      return {
        bg: '#fee2e2',
        color: '#b91c1c'
      }
    }

    if (value?.includes('create')) {
      return {
        bg: '#dbeafe',
        color: '#1d4ed8'
      }
    }

    if (value?.includes('admin')) {
      return {
        bg: '#fef3c7',
        color: '#b45309'
      }
    }

    return {
      bg: '#f1f5f9',
      color: '#475569'
    }
  }


  function renderMetadata(metadata) {
    if (!metadata || Object.keys(metadata).length === 0) {
      return (
        <span className="muted">
          Tidak ada detail
        </span>
      )
    }


    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}
      >
        {
          Object.entries(metadata).map(([key, value]) => (
            <span key={key}>
              <strong>
                {key}:
              </strong>{' '}
              {value}
            </span>
          ))
        }
      </div>
    )
  }



  return (
    <div className="page">


      <header className="page-header">
        <div>

          <p className="eyebrow">
            Audit Log
          </p>


          <h1>
            Aktivitas Keamanan Sistem
          </h1>


          <p className="muted">
            Pantau aktivitas pengguna dan perubahan data pada aplikasi pengaduan masyarakat.
          </p>

        </div>
      </header>



      <section className="card">


        {loading && (
          <p className="muted">
            Memuat aktivitas...
          </p>
        )}



        {!loading && logs.length === 0 && (
          <EmptyState
            title="Belum ada aktivitas"
            description="Aktivitas pengguna akan muncul secara otomatis pada halaman ini."
          />
        )}




        {!loading && logs.length > 0 && (

          <div className="table-wrap">

            <table>


              <thead>

                <tr>
                  <th>
                    Waktu
                  </th>

                  <th>
                    Pengguna
                  </th>

                  <th>
                    Aktivitas
                  </th>

                  <th>
                    Target
                  </th>

                  <th>
                    Detail
                  </th>

                </tr>

              </thead>



              <tbody>

                {logs.map(item => {

                  const actionStyle =
                    getActionStyle(item.action)


                  return (

                    <tr key={item.id}>


                      <td>
                        {formatDate(item.created_at)}
                      </td>



                      <td>

                        <div>

                          <strong>
                            {
                              item.profiles?.full_name ||
                              'System'
                            }
                          </strong>


                          <div>

                            <span
                              style={{
                                display: 'inline-block',
                                marginTop: '5px',
                                padding: '3px 10px',
                                borderRadius: '12px',
                                fontSize: '12px'
                              }}
                            >
                              {
                                item.profiles?.role ||
                                'system'
                              }
                            </span>

                          </div>

                        </div>

                      </td>




                      <td>

                        <span
                          style={{
                            background:
                              actionStyle.bg,

                            color:
                              actionStyle.color,

                            padding:
                              '6px 12px',

                            borderRadius:
                              '20px',

                            fontSize:
                              '13px',

                            fontWeight:
                              '600'
                          }}
                        >

                          {item.action}

                        </span>


                      </td>




                      <td>

                        <strong>
                          {item.target_table}
                        </strong>

                      </td>




                      <td>

                        {renderMetadata(item.metadata)}

                      </td>



                    </tr>

                  )

                })}


              </tbody>


            </table>

          </div>

        )}


      </section>


    </div>
  )
}