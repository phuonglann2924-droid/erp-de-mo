import { useState } from 'react';
import { DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Search, Star, ChevronRight, MapPin, Minus, GripVertical } from 'lucide-react';
import { useApp } from '../../store/AppContext';

function DraggableItem({ id, name, count, starred, type, onStar }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id, data: { name, type } });
  const style = transform ? { transform: CSS.Translate.toString(transform) } : {};

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`flex items-center justify-between p-2 rounded-lg border border-gray-200 bg-white mb-1.5 group cursor-grab ${isDragging ? 'opacity-40 ring-2 ring-blue-400' : 'hover:border-blue-300 hover:shadow-sm'}`}
    >
      <div className="flex items-center gap-2 flex-1">
        <div {...listeners} className="text-gray-300 hover:text-gray-500 cursor-grab">
          <GripVertical size={14} />
        </div>
        {count !== undefined && (
          <span className="w-5 h-5 rounded-full bg-orange-400 text-white text-xs flex items-center justify-center font-medium">{count}</span>
        )}
        <span className="text-sm text-gray-700">{name}</span>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
        <button onClick={() => onStar(id)} className={`p-0.5 ${starred ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`}>
          <Star size={13} fill={starred ? 'currentColor' : 'none'} />
        </button>
        <button className="p-0.5 text-gray-400 hover:text-blue-500">
          <Plus size={13} />
        </button>
        <button className="p-0.5 text-gray-400 hover:text-blue-500">
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}

function DroppableProject({ project, onRemoveJob }) {
  const { setNodeRef, isOver } = useDroppable({ id: `project-${project.id}` });

  return (
    <div
      ref={setNodeRef}
      className={`bg-white border-2 rounded-lg p-3 mb-2 transition-colors ${isOver ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
            <span className="text-sm font-semibold text-gray-800">{project.name}</span>
          </div>
          <div className="flex items-center gap-1 mt-0.5 ml-3">
            <MapPin size={11} className="text-gray-400" />
            <span className="text-xs text-gray-400">{project.location}</span>
          </div>
          {project.jobs.length > 0 && (
            <div className="flex gap-1 mt-1.5 ml-3 flex-wrap">
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">Job ({project.jobs.length})</span>
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">Task ({project.jobs.reduce((a, j) => a + (j.taskCount || 0), 0)})</span>
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">Subtask (2)</span>
            </div>
          )}
        </div>
      </div>

      {/* Jobs in project */}
      {project.jobs.map(job => (
        <div key={job.id} className="flex items-center justify-between py-1 pl-3 border-t border-gray-100">
          <span className="text-xs text-gray-600">{job.name}</span>
          <div className="flex items-center gap-2">
            {job.taskCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-orange-400 text-white text-xs flex items-center justify-center">{job.taskCount}</span>
            )}
            <button onClick={() => onRemoveJob(project.id, job.id)} className="text-red-400 hover:text-red-600">
              <Minus size={13} />
            </button>
          </div>
        </div>
      ))}

      {isOver && (
        <div className="mt-2 border-2 border-dashed border-blue-300 rounded py-3 text-center text-xs text-blue-400">
          Thả vào đây
        </div>
      )}
    </div>
  );
}

function LibraryColumn({ title, hint, items, type, onAddItem, onStar, onShowNext }) {
  const [search, setSearch] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [adding, setAdding] = useState(false);

  const filtered = items.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-gray-800">{title}</span>
          {hint && <span className="text-xs text-gray-400">● {hint}</span>}
        </div>
        <button onClick={() => setAdding(true)} className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center text-blue-600 hover:bg-blue-200">
          <Plus size={13} />
        </button>
      </div>

      <div className="relative mb-2">
        <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search" className="w-full pl-7 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500" />
      </div>

      {adding && (
        <div className="flex gap-1 mb-2">
          <input value={newItemName} onChange={e => setNewItemName(e.target.value)}
            placeholder={`Tên ${title}`} autoFocus
            className="flex-1 border border-blue-400 rounded px-2 py-1 text-xs focus:outline-none"
            onKeyDown={e => {
              if (e.key === 'Enter' && newItemName.trim()) {
                onAddItem(type, newItemName.trim());
                setNewItemName('');
                setAdding(false);
              } else if (e.key === 'Escape') { setAdding(false); setNewItemName(''); }
            }} />
          <button onClick={() => { if (newItemName.trim()) { onAddItem(type, newItemName.trim()); setNewItemName(''); setAdding(false); } }}
            className="px-2 py-1 bg-blue-600 text-white rounded text-xs">+</button>
        </div>
      )}

      <div className="space-y-0">
        {filtered.map(item => (
          <DraggableItem key={item.id} id={item.id} name={item.name}
            count={type === 'jobs' ? item.taskCount : type === 'tasks' ? item.subtaskCount : undefined}
            starred={item.starred} type={type}
            onStar={(id) => onStar(type, id)} />
        ))}
      </div>
    </div>
  );
}

export default function ProjectLibrary() {
  const { library, setLibrary, projects, setProjects, setSetupStep, setActiveTab } = useApp();
  const [selectedJob, setSelectedJob] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [activeDragData, setActiveDragData] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleAddProject = () => {
    setProjects(prev => [...prev, {
      id: `p${Date.now()}`, name: `Name Project ${prev.length + 1}`, location: 'Location', jobs: []
    }]);
  };

  const handleAddItem = (type, name) => {
    setLibrary(prev => ({
      ...prev,
      [type]: [...prev[type], { id: `${type[0]}${Date.now()}`, name, taskCount: 0, subtaskCount: 0, starred: false }]
    }));
  };

  const handleStar = (type, id) => {
    setLibrary(prev => ({
      ...prev,
      [type]: prev[type].map(i => i.id === id ? { ...i, starred: !i.starred } : i)
    }));
  };

  const handleRemoveJob = (projectId, jobId) => {
    setProjects(prev => prev.map(p =>
      p.id === projectId ? { ...p, jobs: p.jobs.filter(j => j.id !== jobId) } : p
    ));
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
    setActiveDragData(event.active.data.current);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveDragData(null);

    if (!over) return;

    const overId = over.id;
    if (typeof overId === 'string' && overId.startsWith('project-')) {
      const projectId = overId.replace('project-', '');
      const draggedItem = [...library.jobs, ...library.tasks, ...library.subtasks].find(i => i.id === active.id);
      if (!draggedItem) return;

      setProjects(prev => prev.map(p => {
        if (p.id !== projectId) return p;
        const alreadyExists = p.jobs.some(j => j.id === active.id);
        if (alreadyExists) return p;
        return { ...p, jobs: [...p.jobs, { id: active.id, name: draggedItem.name, taskCount: draggedItem.taskCount || 0, tasks: [] }] };
      }));
    }
  };

  const handleNext = () => {
    setSetupStep('project-assign');
  };

  const handleBack = () => {
    setActiveTab('Team');
    setSetupStep('team');
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex flex-col h-full">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-gray-700">Setup Base</span>
            <div className="flex gap-1">
              <button onClick={handleBack} className="px-3 py-1 text-sm text-gray-400 hover:text-gray-600">Team</button>
              <button className="px-3 py-1 text-sm font-medium text-blue-600 border-b-2 border-blue-600">Project</button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleBack} className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50">
              ← Back
            </button>
            <button onClick={handleNext} className="flex items-center gap-1 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
              Next →
            </button>
            <button className="p-1.5 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Project list */}
          <div className="w-72 min-w-[288px] border-r border-gray-200 bg-white p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-sm text-gray-800">Project</span>
              <button onClick={handleAddProject} className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center text-blue-600 hover:bg-blue-200">
                <Plus size={13} />
              </button>
            </div>
            {projects.map(project => (
              <DroppableProject key={project.id} project={project} onRemoveJob={handleRemoveJob} />
            ))}
          </div>

          {/* Library */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
            <div className="flex items-center gap-2 mb-4">
              <span className="font-semibold text-sm text-gray-800">Library</span>
              <span className="text-xs text-gray-400">● Drag to Project</span>
            </div>
            <div className="flex gap-4">
              <div className="flex-1 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <LibraryColumn title="Job" hint="Drag to Project"
                  items={library.jobs} type="jobs"
                  onAddItem={handleAddItem} onStar={handleStar} />
              </div>
              <div className="flex-1 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <LibraryColumn title="Task" hint="Drag to Job/Task"
                  items={library.tasks} type="tasks"
                  onAddItem={handleAddItem} onStar={handleStar} />
              </div>
              <div className="flex-1 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <LibraryColumn title="Subtask" hint="Drag to Task/Subtask"
                  items={library.subtasks} type="subtasks"
                  onAddItem={handleAddItem} onStar={handleStar} />
              </div>
            </div>
          </div>
        </div>

        {/* AI input bar */}
        <div className="p-3 border-t border-gray-200 bg-white">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm">
            <Plus size={16} className="text-gray-400" />
            <input className="flex-1 text-sm text-gray-500 focus:outline-none bg-transparent" placeholder="Talk, type, drop anything..." />
            <button className="text-gray-400 hover:text-gray-600">🎤</button>
            <button className="text-gray-400 hover:text-gray-600">⤡</button>
          </div>
        </div>
      </div>

      <DragOverlay>
        {activeId && activeDragData ? (
          <div className="bg-white border-2 border-blue-400 rounded-lg px-3 py-2 shadow-xl text-sm font-medium text-gray-700 flex items-center gap-2">
            <GripVertical size={14} className="text-gray-400" />
            {activeDragData.name}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
