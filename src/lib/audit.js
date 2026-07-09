import { supabase } from './supabase'

export async function logActivity(action, targetTable, targetId = null, metadata = {}) {
  try {
    const { data: userResult } = await supabase.auth.getUser()
    const user = userResult?.user
    if (!user) return

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action,
      target_table: targetTable,
      target_id: targetId,
      metadata
    })
  } catch (error) {
    console.warn('Audit log gagal dicatat:', error.message)
  }
}
