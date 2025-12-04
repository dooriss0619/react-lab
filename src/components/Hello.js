import React, { useEffect, useState, useMemo, useRef } from 'react'
import '../styles/momentum.css'

// Bottom-right Todo floating panel
const TodoPanel = ({ onClose, todos, setTodos }) => {
    const panelRef = useRef(null)
    const [newTodo, setNewTodo] = useState('')
    const [menuAction, setMenuAction] = useState(null) // 'edit' or 'delete'
    const [showMenu, setShowMenu] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [editText, setEditText] = useState('')
    
    const handleAddTodo = (e) => {
        e.preventDefault()
        const text = newTodo.trim()
        if (!text) return
        setTodos((prev) => [...prev, { id: Date.now(), text, completed: false }])
        setNewTodo('')
    }
    
    const handleTodoClick = (todo, e) => {
        if (e.target.type !== 'checkbox' && menuAction) {
            if (menuAction === 'edit') {
                setEditingId(todo.id)
                setEditText(todo.text)
                setMenuAction(null)
            } else if (menuAction === 'delete') {
                setTodos((prev) => prev.filter((t) => t.id !== todo.id))
                setMenuAction(null)
                setShowMenu(false)
            }
        }
    }
    
    const handleEditSubmit = (e, todoId) => {
        e.preventDefault()
        const text = editText.trim()
        if (text) {
            setTodos((prev) => prev.map((t) => 
                t.id === todoId ? { ...t, text } : t
            ))
        }
        setEditingId(null)
        setEditText('')
    }
    
    const handleEditCancel = () => {
        setEditingId(null)
        setEditText('')
    }
    
    return (
        <div className="todo-panel" ref={panelRef}>
            <div className="todo-header">
                <span className="todo-title">Today ▼</span>
                <div style={{ position: 'relative' }}>
                    <button 
                        className="todo-more" 
                        aria-label="More"
                        onClick={() => setShowMenu(!showMenu)}
                    >···</button>
                    {showMenu && (
                        <div className="todo-header-menu">
                            <button className="todo-header-menu-btn" onClick={() => {
                                setMenuAction('edit')
                                setShowMenu(false)
                            }}>
                                <img src={`${process.env.PUBLIC_URL}/images/icon8.png`} alt="edit" className="todo-header-menu-icon" /> Edit
                            </button>
                            <button className="todo-header-menu-btn" onClick={() => {
                                setMenuAction('delete')
                                setShowMenu(false)
                            }}>
                                <img src={`${process.env.PUBLIC_URL}/images/icon9.png`} alt="clear" className="todo-header-menu-icon" /> Clear
                            </button>
                        </div>
                    )}
                </div>
            </div>
            <ul className="todo-list">
                {todos.map((todo) => (
                    <li 
                        key={todo.id} 
                        className={`todo-item ${menuAction ? 'action-mode' : ''}`}
                        onClick={(e) => handleTodoClick(todo, e)}
                    >
                        {editingId === todo.id ? (
                            <form onSubmit={(e) => handleEditSubmit(e, todo.id)} className="todo-edit-form">
                                <input 
                                    type="text"
                                    value={editText}
                                    onChange={(e) => setEditText(e.target.value)}
                                    className="todo-edit-input"
                                    autoFocus
                                    onBlur={handleEditCancel}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Escape') {
                                            handleEditCancel()
                                        }
                                    }}
                                />
                            </form>
                        ) : (
                            <label className={todo.completed ? 'completed' : ''}>
                                <input 
                                    type="checkbox" 
                                    checked={todo.completed || false}
                                    onChange={(e) => {
                                        setTodos((prev) => prev.map((t) => 
                                            t.id === todo.id ? { ...t, completed: e.target.checked } : t
                                        ))
                                    }}
                                />
                                <span>{todo.text}</span>
                            </label>
                        )}
                    </li>
                ))}
            </ul>
            {menuAction && (
                <div className="todo-action-hint">
                    Click a todo to {menuAction === 'edit' ? 'edit' : 'delete'} it
                </div>
            )}
            <form onSubmit={handleAddTodo} className="todo-add-form">
                <input 
                    type="text" 
                    placeholder="+ Add a task"
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    className="todo-add-input"
                />
            </form>
            <div className="todo-pointer" />
        </div>
    )
}

// Weather/top/bottom UI + Todo panel (restored)
const Hello = () => {
    const [phase, setPhase] = useState('ask')
    const [name, setName] = useState('')
    const [input, setInput] = useState('')
    const [todos, setTodos] = useState([])
    const [modal, setModal] = useState(null) // weather | location | clock | links | todo | null
    const [focusMenu, setFocusMenu] = useState(null) // id of todo to show menu for
    const greetTimeout = useRef(null)

    const [widgetWeather, setWidgetWeather] = useState(null)
    const [widgetLoading, setWidgetLoading] = useState(false)
    const weatherFetchedRef = useRef(false)

    const time0 = useMemo(() => new Date(), [])
    const [now, setNow] = useState(time0)

    const quotes = [
        "Small steps every day lead to big changes.",
        "Do what you can, with what you have, where you are.",
        "The future depends on what you do today.",
        "Believe you can, and you're halfway there.",
        "Your vibe attracts your tribe.",
        "Dream big, start small, act now.",
        "Every day is a new chance to become a better version of yourself.",
        "You don't have to be perfect to be amazing.",
        "Sometimes the smallest step in the right direction ends up being the biggest one.",
        "Keep going; your future self will thank you."
    ]
    
    const [randomQuote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)])

    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 1000)
        return () => clearInterval(t)
    }, [])

    useEffect(() => {
        if (weatherFetchedRef.current || !navigator.geolocation) return
        weatherFetchedRef.current = true
        setWidgetLoading(true)
        navigator.geolocation.getCurrentPosition(
            (p) => {
                const { latitude: lat, longitude: lon } = p.coords
                const API_KEY = '6781ddfeb516e448d8dd997601736126'
                const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=kr`
                fetch(url)
                    .then((r) => (r.ok ? r.json() : null))
                    .then((j) => { if (j) setWidgetWeather(j) })
                    .catch(() => {})
                    .finally(() => setWidgetLoading(false))
            },
            () => setWidgetLoading(false),
            { enableHighAccuracy: true, timeout: 8000 }
        )
    }, [])

    const submitName = (e) => {
        e.preventDefault()
        const v = input.trim()
        if (!v) return
        setName(v)
        setInput('')
        setPhase('greet')
        greetTimeout.current = setTimeout(() => setPhase('main'), 1200)
    }
    useEffect(() => () => clearTimeout(greetTimeout.current), [])

    const submitTodo = (e) => {
        e.preventDefault()
        const t = input.trim()
        if (!t) return
        setTodos((prev) => [...prev, { id: Date.now(), text: t, completed: false }])
        setInput('')
    }

    const fmtTime = (d) => `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`

    const WeatherWidget = () => (
        <button className="weather-widget" onClick={() => setModal('weather')}>
            {widgetLoading && <span>로딩중...</span>}
            {!widgetLoading && widgetWeather && (
                <>
                    <img src={`${process.env.PUBLIC_URL}/images/icon2.png`} alt="weather" className="weather-icon" />
                    <div className="weather-info">
                        <span className="weather-temp">{Math.round(widgetWeather.main.temp)}°C</span>
                        <span className="weather-location">{widgetWeather.name}</span>
                    </div>
                </>
            )}
        </button>
    )

    const LocationPanel = () => {
        const [pos, setPos] = useState(null)
        const [error, setError] = useState('')
        useEffect(() => {
            if (!navigator.geolocation) { setError('이 브라우저는 위치 정보를 지원하지 않습니다.'); return }
            navigator.geolocation.getCurrentPosition(
                (p) => setPos({ lat: p.coords.latitude, lon: p.coords.longitude }),
                (err) => setError(err.message),
                { enableHighAccuracy: true, timeout: 8000 }
            )
        }, [])
        return (
            <div>
                {error && <p className="error">{error}</p>}
                {pos && (<p>위도: {pos.lat.toFixed(4)} / 경도: {pos.lon.toFixed(4)}</p>)}
                {!error && !pos && <p>위치 정보를 가져오는 중…</p>}
            </div>
        )
    }

    const LinksPanel = () => {
        const panelRef = useRef(null)
        const items = [
            { icon: `${process.env.PUBLIC_URL}/images/icon4.png`, label: 'Chrome Tap', url: '#' },
            { icon: `${process.env.PUBLIC_URL}/images/icon5.png`, label: 'Apps', url: '#' },
            { icon: `${process.env.PUBLIC_URL}/images/icon6.png`, label: 'My Blog', url: '#' },
            { icon: `${process.env.PUBLIC_URL}/images/icon7.png`, label: 'NEW LINK', url: '#', isNew: true },
        ]
        return (
            <div className="links-panel" ref={panelRef}>
                <div className="links-pointer" />
                <div className="links-list">
                    {items.map((item, i) => (
                        <a key={i} href={item.url} className={`link-item ${item.isNew ? 'new-link' : ''}`}>
                            <img src={item.icon} alt="" className="link-icon-img" />
                            <span className="link-label">{item.label}</span>
                        </a>
                    ))}
                </div>
            </div>
        )
    }

    const WeatherPanel = () => {
        return (
            <div>
                {widgetLoading && <p>날씨 정보를 가져오는 중…</p>}
                {!widgetLoading && widgetWeather && (
                    <div>
                        <p>위치: {widgetWeather.name} / 온도: {Math.round(widgetWeather.main.temp)}°C</p>
                        <p>체감: {Math.round(widgetWeather.main.feels_like)}°C / 습도: {widgetWeather.main.humidity}%</p>
                        <p>상태: {widgetWeather.weather && widgetWeather.weather[0] && widgetWeather.weather[0].description}</p>
                    </div>
                )}
                {!widgetLoading && !widgetWeather && <p>날씨 정보를 불러올 수 없습니다.</p>}
            </div>
        )
    }

    const bgStyle = {
        backgroundImage: `linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.15)), url(${process.env.PUBLIC_URL}/images/sky.jpg)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
    }

    return (
        <div className="momentum" style={bgStyle}>
            {phase === 'ask' && (
                <div className="screen ask">
                    <div className="question">Hello, what's your name?</div>
                    <form onSubmit={submitName} className="name-form">
                        <input className="underline-input" type="text" value={input} onChange={(e) => setInput(e.target.value)} autoFocus />
                    </form>
                </div>
            )}

            {phase === 'greet' && (
                <div className="screen greet">
                    <div className="greet-text">{name}님 안녕하세요</div>
                </div>
            )}

            {phase === 'main' && (
                <div className="screen main">
                    <div className="topbar">
                        <div className="links-menu" style={{ position: 'relative' }}>
                            <button className="links-toggle" onClick={() => setModal(modal === 'links' ? null : 'links')}>
                                Links
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <path d="m21 21-4.35-4.35"></path>
                                </svg>
                            </button>
                            {modal === 'links' && <LinksPanel />}
                        </div>
                        <WeatherWidget />
                    </div>

                    <div className="bottombar">
                        <button className="settings-toggle" onClick={() => {}}>
                            <img className="settings-icon" src={`${process.env.PUBLIC_URL}/images/icon3.png`} alt="settings" />
                        </button>
                        <button className="region-toggle" onClick={() => setModal('location')}>
                            <span className="region-label">Korea</span>
                        </button>
                    </div>

                    <button className="todo-toggle" onClick={() => setModal(modal === 'todo' ? null : 'todo')}>Todo</button>

                    <div className="center">
                        <div className="hero-time">{fmtTime(now)}</div>
                        <div className="hero-sub">Find your calm.</div>
                        {todos.length === 0 ? (
                            <form onSubmit={submitTodo} className="todo-form">
                                <div className="focus-question">What is your main focus for today?</div>
                                <input className="underline-input" type="text" value={input} onChange={(e) => setInput(e.target.value)} />
                            </form>
                        ) : (
                            <div className="main-focus">
                                <div className="focus-header">TODAY</div>
                                <div className="focus-items">
                                    {todos.map((t) => (
                                        <div key={t.id} className="focus-item-wrapper">
                                            {focusMenu === t.id && focusMenu === 'edit-' + t.id ? (
                                                <form onSubmit={(e) => {
                                                    e.preventDefault()
                                                    const text = input.trim()
                                                    if (text) {
                                                        setTodos((prev) => prev.map((todo) => 
                                                            todo.id === t.id ? { ...todo, text } : todo
                                                        ))
                                                    }
                                                    setFocusMenu(null)
                                                    setInput('')
                                                }} className="focus-edit-form">
                                                    <input 
                                                        type="text"
                                                        value={input}
                                                        onChange={(e) => setInput(e.target.value)}
                                                        className="focus-edit-input"
                                                        autoFocus
                                                        onBlur={() => {
                                                            setFocusMenu(null)
                                                            setInput('')
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Escape') {
                                                                setFocusMenu(null)
                                                                setInput('')
                                                            }
                                                        }}
                                                    />
                                                </form>
                                            ) : (
                                                <>
                                                    <label className={`focus-item ${t.completed ? 'completed' : ''}`}>
                                                        <input 
                                                            type="checkbox" 
                                                            checked={t.completed || false}
                                                            onChange={(e) => {
                                                                setTodos((prev) => prev.map((todo) => 
                                                                    todo.id === t.id ? { ...todo, completed: e.target.checked } : todo
                                                                ))
                                                            }} 
                                                        />
                                                        <span>{t.text}</span>
                                                        <button 
                                                            className="focus-more" 
                                                            onClick={(e) => {
                                                                e.preventDefault()
                                                                setFocusMenu(focusMenu === t.id ? null : t.id)
                                                            }}
                                                        >⋯</button>
                                                    </label>
                                                    {focusMenu === t.id && (
                                                        <div className="focus-menu">
                                                            <div className="focus-menu-pointer" />
                                                            <button className="focus-menu-item" onClick={() => {
                                                                setInput(t.text)
                                                                setFocusMenu('edit-' + t.id)
                                                            }}>
                                                                <img src={`${process.env.PUBLIC_URL}/images/icon8.png`} alt="edit" className="focus-menu-icon" /> Edit
                                                            </button>
                                                            <button className="focus-menu-item" onClick={() => {
                                                                setTodos((prev) => prev.filter((todo) => todo.id !== t.id))
                                                                setFocusMenu(null)
                                                            }}>
                                                                <img src={`${process.env.PUBLIC_URL}/images/icon9.png`} alt="clear" className="focus-menu-icon" /> Clear
                                                            </button>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {modal && modal !== 'todo' && modal !== 'links' && (
                        <div className="modal-backdrop" onClick={() => setModal(null)}>
                            <div className="modal" onClick={(e) => e.stopPropagation()}>
                                <div className="modal-header">
                                    <span>{modal === 'weather' ? '날씨' : modal === 'location' ? '위치' : modal === 'clock' ? '시계' : ''}</span>
                                    <button className="close" onClick={() => setModal(null)}>×</button>
                                </div>
                                <div className="modal-body">
                                    {modal === 'clock' && <div className="big-time">{fmtTime(now)}</div>}
                                    {modal === 'location' && <LocationPanel />}
                                    {modal === 'weather' && <WeatherPanel />}
                                </div>
                            </div>
                        </div>
                    )}

                    {modal === 'todo' && <TodoPanel onClose={() => setModal(null)} todos={todos} setTodos={setTodos} />}
                    
                    <div className="quote-container">
                        <div className="quote-text">" {randomQuote} "</div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Hello
