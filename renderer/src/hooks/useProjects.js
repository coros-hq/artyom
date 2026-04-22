import { useState, useEffect } from 'react'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function useProjects(mode) {
  const [projects, setProjects] = useState([])
  const [activeProject, setActiveProject] = useState(null)

  // Reload projects when mode changes
  useEffect(() => {
    if (!mode) return
    setActiveProject(null)
    refreshList()
  }, [mode])

  async function refreshList() {
    const list = await window.projects.list(mode)
    setProjects(list)
    return list
  }

  async function createProject(name) {
    const project = {
      id: generateId(),
      name: name || `${mode === 'design' ? 'Design' : 'Business'} project ${Date.now()}`,
      mode,
      systemPrompt: '',
      tokens: null,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await window.projects.save(mode, project)
    await refreshList()
    setActiveProject(project)
    return project
  }

  async function loadProject(id) {
    const project = await window.projects.load(mode, id)
    if (project) setActiveProject(project)
    return project
  }

  async function saveMessages(messages) {
    if (!activeProject) return
    const updated = { ...activeProject, messages }
    await window.projects.save(mode, updated)
    setActiveProject(updated)
    setProjects(prev => prev.map(p =>
      p.id === updated.id
        ? { ...p, updatedAt: updated.updatedAt, messageCount: messages.length }
        : p
    ))
  }

  function saveMessagesLocal(messages) {
    setActiveProject(prev => prev ? { ...prev, messages } : prev)
  }

  async function updateProject(changes) {
    if (!activeProject) return
    const updated = { ...activeProject, ...changes }
    await window.projects.save(mode, updated)
    setActiveProject(updated)
    await refreshList()
  }

  async function deleteProject(id) {
    await window.projects.delete(mode, id)
    if (activeProject?.id === id) setActiveProject(null)
    await refreshList()
  }

  async function renameProject(id, name) {
    const project = await window.projects.load(mode, id)
    if (!project) return
    await window.projects.save(mode, { ...project, name })
    await refreshList()
    if (activeProject?.id === id) setActiveProject(prev => ({ ...prev, name }))
  }

  return {
    projects,
    activeProject,
    createProject,
    loadProject,
    saveMessages,
    saveMessagesLocal,
    updateProject,
    deleteProject,
    renameProject,
    setActiveProject,
  }
}