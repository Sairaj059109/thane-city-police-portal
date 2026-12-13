        {cloudAi.map(it => {
            const Icon=it.icon, connected=connections.includes(it.id)
            return <div className="integration-card" key={it.id}>
              <div className="integration-card-top"><span className="integration-icon"><Icon size={20}/></span><span className="connection-pill link-only"><i/>{connected?'Connected':'Not connected'}</span></div>
              <h3>{it.name}</h3><p>{it.desc}</p><p className="muted" style={{fontSize:12}}>{it.oauth}</p>
              <div className="integration-bottom"><a href={it.url} target="_blank" rel="noreferrer">Provider dashboard <ExternalLink size={14}/></a>
                {connected ? <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" className="secondary-button" disabled={busy} onClick={()=>void testConnection(it.id)}>Test</button><button type="button" className="secondary-button" disabled={busy} onClick={()=>void disconnect(it.id)}>Disconnect</button></div> : <div style={{display:'flex',gap:8,flexWrap:'wrap',width:'100%'}}><input type="password" autoComplete="off" aria-label={`${it.name} API key`} placeholder="Paste API key" value={apiKeys[it.id] || ''} onChange={e=>setApiKeys(old=>({...old,[it.id]:e.target.value}))} style={{minWidth:0,flex:'1 1 160px',padding:8,border:'1px solid var(--line)',borderRadius:7,background:'var(--panel)',color:'var(--text)'}}/><button type="button" className="secondary-button" disabled={busy || !(apiKeys[it.id] || '').trim()} onClick={()=>void saveConnection(it.id)}>Connect</button></div>}
              </div>
            </div>
          })}
          {(() => {
            const localConnected = connections.includes('local-ollama')
            return <div className="integration-card" key="local-ollama">
              <div className="integration-card-top"><span className="integration-icon"><BrainCircuit size={20}/></span><span className="connection-pill link-only"><i/>{localConnected ? 'Connected' : 'Setup required'}</span></div>
              <h3>Local Ollama (Local AI Gateway)</h3>
              <p>Use the self-hosted local model without a paid AI API key.</p>
              <p className="muted" style={{fontSize:12}}>Server-configured connection. No API key belongs in this form.</p>
              <div className="integration-bottom"><span>{localConnected ? 'Local gateway is configured for this app.' : 'The gateway is not being reported as available. Check the gateway URL, token, and Edge Function logs.'}</span></div>
            </div>
          })()}
        </div>