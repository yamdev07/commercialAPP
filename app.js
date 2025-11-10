const { createApp, ref, reactive, computed } = Vue;

createApp({
  data() {
    return {
      user: null,
      loginEmail: '',
      loginPass: '',
      view: 'dashboard',
      modal: null,
      clientSearch: '',
      // stockage local (sera remplacé par API en prod)
      commerciaux: [],
      clients: [],
      visites: [],
      ventes: []
    }
  },
  computed: {
    isAdmin() { return this.user && this.user.role === 'admin'; },
    totalVentes() {
      return this.ventes.filter(v => v.status === 'Gagné').reduce((s,x) => s + Number(x.amount||0),0);
    },
    filteredClients() {
      const q = this.clientSearch && this.clientSearch.toLowerCase();
      if(!q) return this.clients;
      return this.clients.filter(c => c.name.toLowerCase().includes(q) || (c.phone||'').includes(q));
    }
  },
  methods: {
    btnClass(name){
      return ['text-left px-3 py-2 rounded', this.view===name ? 'bg-slate-100 font-semibold' : 'hover:bg-slate-50'].join(' ');
    },
    login(role){
      // simulation : crée un user et charge données mock si première fois
      this.user = { id: role==='admin' ? 'u-admin' : 'u-1', name: role==='admin' ? 'Admin AnyxTech' : 'Commercial Demo', role };
      if(!localStorage.getItem('anyx_demo_init')) this.initDemo();
      this.loadFromStorage();
      this.view = 'dashboard';
    },
    logout(){
      this.user = null;
    },
    initDemo(){
      const now = new Date().toISOString().slice(0,10);
      const demo = {
        commerciaux: [
          { id: 'c1', name: 'Kossi', email: 'kossi@anyxtech.com', objective: 2000000 },
          { id: 'c2', name: 'Aminata', email: 'amina@anyxtech.com', objective: 1500000 }
        ],
        clients: [
          { id: 'cl1', name: 'Société A', phone: '00229 90 00 00 01', city:'Cotonou' },
          { id: 'cl2', name: 'Entreprise B', phone: '00229 90 00 00 02', city:'Porto-Novo' }
        ],
        visites: [
          { id:'v1', title:'Visite Présentation', clientId:'cl1', clientName:'Société A', date: now, status: 'Prévu' }
        ],
        ventes: [
          { id:'s1', title:'Contrat Support', clientId:'cl1', clientName:'Société A', amount: 500000, status:'Négociation', commercialId:'c1' }
        ]
      };
      localStorage.setItem('anyx_demo', JSON.stringify(demo));
      localStorage.setItem('anyx_demo_init', '1');
    },
    loadFromStorage(){
      const d = JSON.parse(localStorage.getItem('anyx_demo')||'{}');
      this.commerciaux = d.commerciaux || [];
      this.clients = d.clients || [];
      this.visites = d.visites || [];
      this.ventes = d.ventes || [];
    },
    saveToStorage(){
      const d = { commerciaux: this.commerciaux, clients: this.clients, visites: this.visites, ventes: this.ventes };
      localStorage.setItem('anyx_demo', JSON.stringify(d));
    },
    openAdd(type){
      if(type==='commercial'){
        this.modal = {
          title: 'Nouveau commercial',
          body: `<label class="block mb-2">Nom<input id="m_name" class="w-full border p-2 rounded" /></label>
                 <label class="block mb-2">Email<input id="m_email" class="w-full border p-2 rounded" /></label>
                 <label class="block mb-2">Objectif<input id="m_obj" class="w-full border p-2 rounded" /></label>`,
          action: () => {
            const name = document.getElementById('m_name').value;
            const email = document.getElementById('m_email').value;
            const objective = Number(document.getElementById('m_obj').value||0);
            this.commerciaux.push({ id: 'c'+Date.now(), name, email, objective });
            this.saveToStorage();
            this.closeModal();
          }
        }
      } else if(type==='client'){
        this.modal = {
          title: 'Nouveau client',
          body: `<label class="block mb-2">Nom<input id="cl_name" class="w-full border p-2 rounded" /></label>
                 <label class="block mb-2">Téléphone<input id="cl_phone" class="w-full border p-2 rounded" /></label>
                 <label class="block mb-2">Ville<input id="cl_city" class="w-full border p-2 rounded" /></label>`,
          action: () => {
            const name = document.getElementById('cl_name').value;
            const phone = document.getElementById('cl_phone').value;
            const city = document.getElementById('cl_city').value;
            this.clients.push({ id: 'cl'+Date.now(), name, phone, city });
            this.saveToStorage();
            this.closeModal();
          }
        }
      } else if(type==='visit'){
        this.modal = {
          title: 'Nouveau RDV',
          body: `<label class="block mb-2">Titre<input id="v_title" class="w-full border p-2 rounded" /></label>
                 <label class="block mb-2">Client<select id="v_client" class="w-full border p-2 rounded">${this.clients.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
                 <label class="block mb-2">Date<input id="v_date" type="date" class="w-full border p-2 rounded" /></label>`,
          action: () => {
            const title = document.getElementById('v_title').value;
            const clientId = document.getElementById('v_client').value;
            const client = this.clients.find(c=>c.id===clientId) || {};
            const date = document.getElementById('v_date').value;
            this.visites.push({ id:'v'+Date.now(), title, clientId, clientName: client.name||'N/A', date, status:'Prévu' });
            this.saveToStorage();
            this.closeModal();
          }
        }
      } else if(type==='vente'){
        this.modal = {
          title: 'Nouvelle opportunité',
          body: `<label class="block mb-2">Titre<input id="s_title" class="w-full border p-2 rounded" /></label>
                 <label class="block mb-2">Client<select id="s_client" class="w-full border p-2 rounded">${this.clients.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
                 <label class="block mb-2">Montant<input id="s_amt" type="number" class="w-full border p-2 rounded" /></label>`,
          action: () => {
            const title = document.getElementById('s_title').value;
            const clientId = document.getElementById('s_client').value;
            const client = this.clients.find(c=>c.id===clientId) || {};
            const amount = Number(document.getElementById('s_amt').value||0);
            this.ventes.push({ id:'s'+Date.now(), title, clientId, clientName: client.name||'N/A', amount, status:'Négociation' });
            this.saveToStorage();
            this.closeModal();
          }
        }
      }
    },
    closeModal(){ this.modal = null; },
    editCommercial(c){
      this.modal = {
        title: 'Modifier commercial',
        body: `<label class="block mb-2">Nom<input id="e_name" value="${c.name}" class="w-full border p-2 rounded" /></label>
               <label class="block mb-2">Email<input id="e_email" value="${c.email}" class="w-full border p-2 rounded" /></label>
               <label class="block mb-2">Objectif<input id="e_obj" value="${c.objective||0}" class="w-full border p-2 rounded" /></label>`,
        action: () => {
          c.name = document.getElementById('e_name').value;
          c.email = document.getElementById('e_email').value;
          c.objective = Number(document.getElementById('e_obj').value||0);
          this.saveToStorage();
          this.closeModal();
        }
      }
    },
    deleteCommercial(id){
      if(!confirm('Supprimer commercial ?')) return;
      this.commerciaux = this.commerciaux.filter(c=>c.id!==id);
      this.saveToStorage();
    },
    openClient(cl){
      this.modal = {
        title: `Client — ${cl.name}`,
        body: `<div><strong>Téléphone:</strong> ${cl.phone||''}</div><div><strong>Ville:</strong> ${cl.city||''}</div><div class="mt-2"><strong>Notes:</strong><textarea id="note" class="w-full border p-2 rounded"></textarea></div>`,
        action: () => {
          // pour demo on n'enregistre pas les notes. En prod: POST vers API
          this.closeModal();
        }
      }
    },
    toggleVisitStatus(v){
      v.status = v.status==='Prévu' ? 'Visité' : 'Prévu';
      this.saveToStorage();
    },
    markWon(id){
      const s = this.ventes.find(x=>x.id===id);
      if(s) { s.status = 'Gagné'; this.saveToStorage(); }
    },
    deleteVente(id){
      if(!confirm('Supprimer opportunité ?')) return;
      this.ventes = this.ventes.filter(x=>x.id!==id);
      this.saveToStorage();
    },
    exportCSV(){
      const rows = [
        ['id','titre','client','montant','statut'],
        ...this.ventes.map(v => [v.id, v.title, v.clientName, v.amount, v.status])
      ];
      const csv = rows.map(r => r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'ventes.csv'; a.click();
      URL.revokeObjectURL(url);
    }
  },
  mounted(){
    if(localStorage.getItem('anyx_demo')) this.loadFromStorage();
  }
}).mount('#app');
