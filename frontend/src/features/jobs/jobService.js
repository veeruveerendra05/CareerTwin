import axiosClient from '../../api/axiosClient'
export async function getJobs(params) { const { data } = await axiosClient.get('/jobs', { params }); return data }
export async function getJobById(id) { const { data } = await axiosClient.get(`/jobs/${id}`); return data }
export async function createJob(payload) { const { data } = await axiosClient.post('/jobs', payload); return data }
export async function analyzeJob(id) { const { data } = await axiosClient.post(`/jobs/${id}/analyze`); return data }
export async function getJobMatch(id) { const { data } = await axiosClient.get(`/jobs/${id}/match`); return data }
export async function matchJob(id, payload) { const { data } = await axiosClient.post(`/jobs/${id}/match`, payload); return data }
export async function analyzeJobAIFit(id, payload) { const { data } = await axiosClient.post(`/jobs/${id}/ai-fit`, payload); return data }
export async function searchLiveJobs(params) { const { data } = await axiosClient.get('/jobs/live/search', { params }); return data }
export async function searchHimalayasJobs(params) { const { data } = await axiosClient.get('/jobs/himalayas/search', { params }); return data }
export async function browseHimalayasJobs(params) { const { data } = await axiosClient.get('/jobs/himalayas/browse', { params }); return data }
export async function getEstimatedSalary(params) { const { data } = await axiosClient.get('/jobs/live/salary-estimate', { params }); return data }
export async function getCompanySalary(params) { const { data } = await axiosClient.get('/jobs/live/company-salary', { params }); return data }
export async function searchGoogleJobs(params) { const { data } = await axiosClient.get('/jobs/serpapi/search', { params }); return data }
export async function syncJobs(params) { const { data } = await axiosClient.post('/jobs/sync', null, { params }); return data }
export async function getSyncStatus() { const { data } = await axiosClient.get('/jobs/sync/status'); return data }
export async function getInteractionsSummary() { const { data } = await axiosClient.get('/jobs/interactions/summary'); return data }
export async function recordJobView(id, jobData) { const { data } = await axiosClient.post(`/jobs/${id}/view`, { job_data: jobData }); return data }
export async function toggleSaveJob(id, saved, jobData) { const { data } = await axiosClient.post(`/jobs/${id}/save`, { saved, job_data: jobData }); return data }
export async function confirmJobApplication(id, payload) { const { data } = await axiosClient.post(`/jobs/${id}/apply-confirm`, payload); return data }

/**
 * Direct CORS-enabled fallback to Remotive public remote jobs API.
 * Ensures the Jobs page always displays real, fresh job openings even when
 * the backend server is cold-starting or temporarily unavailable (e.g. HTTP 503).
 */
export async function fetchPublicJobsFallback(query = '') {
  const cleanQuery = (query || '').trim()
  const params = new URLSearchParams({ limit: '30' })
  if (cleanQuery && cleanQuery.toLowerCase() !== 'software engineer') {
    params.set('search', cleanQuery)
  } else {
    params.set('category', 'software-dev')
  }

  const res = await fetch(`https://remotive.com/api/remote-jobs?${params.toString()}`)
  if (!res.ok) {
    throw new Error(`Public jobs feed returned ${res.status}`)
  }
  const data = await res.json()
  const rawJobs = Array.isArray(data?.jobs) ? data.jobs : []

  const formatEmploymentType = (t) => {
    const map = {
      full_time: 'Full-time',
      part_time: 'Part-time',
      contract: 'Contract',
      internship: 'Internship',
      freelance: 'Contract',
    }
    return map[String(t || '').toLowerCase()] || 'Full-time'
  }

  const now = new Date()
  const formattedSyncTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const jobs = rawJobs.map((j) => {
    const postedDate = j.publication_date ? new Date(j.publication_date) : null
    const tags = Array.isArray(j.tags) ? j.tags.slice(0, 8) : []
    return {
      job_id: `remotive_${j.id}`,
      user_id: 'live_market',
      title: j.title || 'Software Engineer',
      company: j.company_name || 'Company',
      location: j.candidate_required_location ? `${j.candidate_required_location} (Remote)` : 'Worldwide Remote',
      job_url: j.url || '',
      application_url: j.url || '',
      description: j.description || '',
      required_skills: tags,
      preferred_skills: [],
      keywords: [...tags, j.category].filter(Boolean),
      work_arrangement: 'Remote',
      is_remote: true,
      employment_type: formatEmploymentType(j.job_type),
      industry: j.category || 'Technology',
      salary_range: j.salary || null,
      source: 'Remotive',
      source_badge: 'Remotive Live',
      employer_logo: j.company_logo || null,
      posting_date: j.publication_date || null,
      posted_at: j.publication_date || null,
      posted_timestamp: postedDate && !isNaN(postedDate.getTime()) ? Math.floor(postedDate.getTime() / 1000) : null,
      last_synchronized_at: now.toISOString(),
    }
  })

  return {
    query: cleanQuery || 'Software Engineer',
    source: 'remotive',
    count: jobs.length,
    jobs,
    formatted_sync_time: formattedSyncTime,
    provider_counts: { Remotive: jobs.length },
  }
}
