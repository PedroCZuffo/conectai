
    const USERS = [
      {id:1,name:'Ana Pereira',role:'Coordenadora de Produto',topics:['produto','requisitos','roadmap'],bio:'Foca em entregas e priorização.'},
      {id:2,name:'Carlos Mendes',role:'Engenheiro Backend',topics:['api','integração','performance'],bio:'Gosta de resolver bugs complexos.'},
      {id:3,name:'Beatriz Costa',role:'Analista de Dados',topics:['relatórios','sql','dashboard'],bio:'Especialista em dados e visualizações.'},
      {id:4,name:'Diego Ramos',role:'Suporte Técnico',topics:['infra','deploy','rede'],bio:'Cuida da infraestrutura e deploys.'},
      {id:5,name:'Fernanda Silva',role:'RH',topics:['contratação','benefícios'],bio:'Gerencia o ciclo do colaborador.'}
    ];

    const SAMPLE_QS = [
      {id:1,from:'Lucas',to:2,title:'Erro 500 na integração do pagamento',body:'Ao tentar processar um pagamento recebo erro 500. Logs mostram Timeout',answers:[{by:2,text:'Provavelmente time out na API externa, verificar retry e timeouts.'}],created:Date.now()-1000*60*60*24},
      {id:2,from:'Mariana',to:null,title:'Como gerar relatório X?',body:'Preciso gerar relatório X com filtros por data e cliente',answers:[],created:Date.now()-1000*60*60*2}
    ];

    // estado local
    let state = {
      route:'home',
      messages: JSON.parse(localStorage.getItem('proto_msgs')||'[]'),
      questions: JSON.parse(localStorage.getItem('proto_qs')||'[]') || SAMPLE_QS
    };

    // Inicialização
    function init(){
      // sidebar
      document.querySelectorAll('#sidebar .menu button').forEach(b=>{
        b.addEventListener('click',()=>navigate(b.dataset.route));
      });
      document.querySelectorAll('[data-route]').forEach(b=>b.addEventListener('click',e=>navigate(e.currentTarget.dataset.route)));

      document.getElementById('globalSearch').addEventListener('input',onSearch);
      document.getElementById('sendBtn').addEventListener('click',sendMessage);
      document.getElementById('suggestBtn').addEventListener('click',suggestAnswers);

      // preencher select de destinatários
      const sel = document.getElementById('toSelect');
      const optAll = document.createElement('option'); optAll.value='all'; optAll.textContent='Comunidade inteira'; sel.appendChild(optAll);
      USERS.forEach(u=>{const o=document.createElement('option');o.value=u.id;o.textContent=u.name+' — '+u.role;sel.appendChild(o)});

      // popular diretório
      renderDirectory();
      renderHomeStats();
      renderProfile();

      // mensagens (simuladas)
      if(state.messages.length===0){
        state.messages = [
          {from:'Beatriz',text:'Alguém sabe como puxar os dados do dashboard?'},
          {from:'João',text:'Já tentou filtrar por período mês atual?'},
        ];
      }
      renderMessages();

      // route
      navigate(getHashRoute()||'home');
      window.addEventListener('hashchange',()=>navigate(getHashRoute()));
    }

    function getHashRoute(){return location.hash.replace('#','')}

    function navigate(route){
      state.route = route;
      // update menu active
      document.querySelectorAll('#sidebar .menu button').forEach(b=>b.classList.toggle('active', b.dataset.route===route));
      // show sections
      ['home','ask','directory','profile'].forEach(r=>document.getElementById('page-'+r).style.display = (r===route?'block':'none'));
      location.hash = '#'+route;
    }

    // --- Home stats ---
    function renderHomeStats(){
      const recent = state.questions.slice(0,3).map(q=>`• ${q.title} — ${q.from}`).join('<br/>')||'Nenhuma pergunta recente.';
      document.getElementById('recentQs').innerHTML = recent;
      const online = USERS.length; document.getElementById('onlineCnt').textContent = online+' online';
      document.getElementById('avgResp').textContent = '≈ 2h 14m';
      document.getElementById('openQs').textContent = state.questions.filter(q=>q.answers.length===0).length;
      document.getElementById('cats').textContent = Array.from(new Set(USERS.flatMap(u=>u.topics))).slice(0,3).join(', ');
      document.getElementById('activity').innerText = state.questions.slice(0,4).map(q=>`${q.from} perguntou: ${q.title}`).join('\n')||'—';
    }

    // --- Directory ---
    function renderDirectory(filter){
      const wrap = document.getElementById('peopleList'); wrap.innerHTML='';
      (USERS.filter(u=>!filter || (u.name+u.role+u.topics.join(' ')).toLowerCase().includes(filter.toLowerCase()))).forEach(u=>{
        const div = document.createElement('div'); div.className='person';
        div.innerHTML = `<div class='avatar'>${u.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</div><div class='meta'><div style="font-weight:700">${u.name}</div><small>${u.role} • ${u.topics.join(', ')}</small></div>`;
        div.addEventListener('click',()=>openProfile(u.id));
        wrap.appendChild(div);
      });
    }

    function openProfile(id){
      const user = USERS.find(u=>u.id==id);
      if(!user) return;
      navigate('profile');
      document.querySelector('#page-profile .avatar').textContent = user.name.split(' ').map(n=>n[0]).slice(0,2).join('');
      document.querySelector('#page-profile .info div:first-child').textContent = user.name;
      document.querySelector('#page-profile .info div:nth-child(2)').textContent = user.role+' — '+user.topics.join(', ');
      document.querySelector('#page-profile .info div:nth-child(3)').textContent = 'Bio: '+user.bio;
      document.getElementById('respCount').textContent = Math.floor(Math.random()*50);
      document.getElementById('respTime').textContent = Math.floor(Math.random()*5)+ 'h';
      document.getElementById('myQs').innerText = state.questions.filter(q=>q.to==id).map(q=>q.title).join('\n')||'Nenhuma pergunta enviada para este especialista.';
    }

    // --- Chat ---
    function renderMessages(){
      const wrap = document.getElementById('messages'); wrap.innerHTML='';
      state.messages.forEach(m=>{
        const div = document.createElement('div'); div.className='msg '+(m.from==='João'?'me':'them');
        div.textContent = `${m.from}: ${m.text}`;
        wrap.appendChild(div);
      });
      wrap.scrollTop = wrap.scrollHeight;
    }

    function sendMessage(){
      const inpt = document.getElementById('msgIn'); const text = inpt.value.trim(); if(!text) return;
      const to = document.getElementById('toSelect').value;
      const isQuestion = text.length>20 || text.includes('?');
      if(isQuestion){
        const q = {id:Date.now(),from:'João',to: to==='all'?null:parseInt(to),title:text.slice(0,60),body:text,answers:[],created:Date.now()};
        state.questions.unshift(q);
        localStorage.setItem('proto_qs', JSON.stringify(state.questions));
        renderHomeStats();
      }
      state.messages.push({from:'João',text});
      setTimeout(()=>simulateAnswer(text,to),700);
      localStorage.setItem('proto_msgs', JSON.stringify(state.messages));
      inpt.value=''; renderMessages();
    }

    function simulateAnswer(text,to){
      const kw = text.toLowerCase();
      const match = USERS.find(u=>u.topics.some(t=>kw.includes(t)));
      if(to!=='all' && to!==null && to!==''){
        const id = parseInt(to);
        const u = USERS.find(x=>x.id===id);
        pushAnswer(u.name, `Olá! Vou verificar e respondo em seguida. (simulado)`);
      } else if(match){
        pushAnswer(match.name, `Oi, me parece relacionado a ${match.topics[0]}. Sugiro checar X e Y. (resposta automática)`);
      } else {
        pushAnswer('Comunidade', 'Alguém já passou por isso? (ping)');
      }
      renderHomeStats();
    }

    function pushAnswer(by,text){
      state.messages.push({from:by,text});
      const q = state.questions.find(q=>q.title && text.toLowerCase().includes(q.title.slice(0,8).toLowerCase()));
      if(q) q.answers.push({by,text});
      localStorage.setItem('proto_msgs', JSON.stringify(state.messages));
      localStorage.setItem('proto_qs', JSON.stringify(state.questions));
      renderMessages(); renderDirectory();
    }

    function suggestAnswers(){
      const text = document.getElementById('msgIn').value.toLowerCase();
      if(!text){alert('Escreva parte da sua dúvida primeiro.');return}
      const hints = state.questions.filter(q=>q.title.toLowerCase().includes(text) || q.body.toLowerCase().includes(text));
      if(hints.length){
        alert('Sugestões encontradas:\n' + hints.map(h=>h.title+' — de '+h.from).join('\n'));
      } else {
        alert('Nenhuma sugestão encontrada — tente palavras diferentes (ex: erro, relatório, deploy)');
      }
    }

    function onSearch(e){
      const q = e.target.value;
      renderDirectory(q);
      if(q && q.length>2) navigate('directory');
    }

    function seedExample(){
      const texts = [
        'Erro 500 ao chamar /payments',
        'Como criar relatório por cliente?',
        'Deploy falhou com timeout',
        'Consulta SQL muito lenta',
      ];
      const t = texts[Math.floor(Math.random()*texts.length)];
      document.getElementById('msgIn').value = t; navigate('ask');
    }

    init();