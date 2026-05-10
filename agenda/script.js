let nav = 0;
let clicked = null;

// Garante que o sistema inicie assim que a página/app carregar
window.addEventListener('load', () => {
    load();
});

function load() {
    const dt = new Date();
    if (nav !== 0) dt.setMonth(new Date().getMonth() + nav);

    const month = dt.getMonth();
    const year = dt.getFullYear();

    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const paddingDays = firstDayOfMonth.getDay();

    // Atualiza o título do mês (ex: Janeiro 2026)
    const monthDisplay = document.getElementById('monthDisplay');
    if (monthDisplay) {
        monthDisplay.innerText = `${dt.toLocaleDateString('pt-br', { month: 'long' })} ${year}`;
    }
    
    const calendar = document.getElementById('calendar');
    if (!calendar) return;
    calendar.innerHTML = '';

    // Busca os dados atualizados do LocalStorage
    const appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const feriados = ['1/1', '21/4', '1/5', '7/9', '12/10', '2/11', '15/11', '25/12'];

    // Gera os quadrados do calendário
    for(let i = 1; i <= paddingDays + daysInMonth; i++) {
        const daySquare = document.createElement('div');
        daySquare.classList.add('day');

        if (i > paddingDays) {
            const dayNum = i - paddingDays;
            const dayString = `${dayNum}/${month + 1}/${year}`;
            daySquare.innerText = dayNum;

            const dateObj = new Date(year, month, dayNum);
            
            // Estilização de finais de semana e feriados
            if (dateObj.getDay() === 0 || dateObj.getDay() === 6) daySquare.classList.add('weekend');
            if (feriados.includes(`${dayNum}/${month + 1}`)) daySquare.classList.add('holiday');

            // Verifica se este dia tem agendamento
            if (appointments.find(e => e.date === dayString)) {
                daySquare.classList.add('booked');
            }

            daySquare.onclick = () => openModal(dayString);
        } else {
            daySquare.style.visibility = 'hidden';
            daySquare.classList.add('padding');
        }
        calendar.appendChild(daySquare);
    }

    // Atualiza a Dashboard ao lado
    updateDashboard();
}

function openModal(date) {
    clicked = date;
    const appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const appointment = appointments.find(e => e.date === clicked);
    
    const dateText = document.getElementById('dateText');
    if (dateText) dateText.innerText = date;

    const modal = document.getElementById('bookingModal');
    if (!modal) return;

    if (appointment) {
        document.getElementById('modalTitle').innerText = "Agendamento";
        document.getElementById('clientName').value = appointment.client;
        document.getElementById('serviceDescription').value = appointment.service;
        document.getElementById('clientName').disabled = true;
        document.getElementById('serviceDescription').disabled = true;
        document.getElementById('saveButton').style.display = 'none';
        document.getElementById('deleteButton').style.display = 'block';
    } else {
        document.getElementById('modalTitle').innerText = "Novo Agendamento";
        document.getElementById('clientName').value = '';
        document.getElementById('serviceDescription').value = '';
        document.getElementById('clientName').disabled = false;
        document.getElementById('serviceDescription').disabled = false;
        document.getElementById('saveButton').style.display = 'block';
        document.getElementById('deleteButton').style.display = 'none';
    }
    modal.style.display = 'block';
}

function saveAppointment() {
    const name = document.getElementById('clientName').value;
    const desc = document.getElementById('serviceDescription').value;

    if (name && desc) {
        let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        appointments.push({ date: clicked, client: name, service: desc });
        localStorage.setItem('appointments', JSON.stringify(appointments));
        closeModal();
    } else {
        alert("Por favor, preencha o nome do cliente e o serviço!");
    }
}

function deleteAppointment() {
    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const updated = appointments.filter(e => e.date !== clicked);
    localStorage.setItem('appointments', JSON.stringify(updated));
    closeModal();
}

// Lógica da Dashboard (Tabela ao lado)
function updateDashboard() {
    const list = document.getElementById('appointmentsList');
    if (!list) return;
    list.innerHTML = '';

    const appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    
    // Ordena por data (mais antigos primeiro)
    appointments.sort((a, b) => {
        const d1 = a.date.split('/').reverse().join('');
        const d2 = b.date.split('/').reverse().join('');
        return d1.localeCompare(d2);
    });

    appointments.forEach(app => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${app.date}</td>
            <td title="${app.service}">${app.client}</td>
            <td><button class="btn-delete-small" onclick="deleteFromDashboard('${app.date}')">❌</button></td>
        `;
        list.appendChild(row);
    });
}

function deleteFromDashboard(date) {
    if (confirm(`Remover agendamento do dia ${date}?`)) {
        let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        const updated = appointments.filter(e => e.date !== date);
        localStorage.setItem('appointments', JSON.stringify(updated));
        load(); // Recarrega tudo
    }
}

function closeModal() {
    const modal = document.getElementById('bookingModal');
    if (modal) modal.style.display = 'none';
    clicked = null;
    load();
}

// Eventos de Navegação do Calendário
document.getElementById('nextButton').onclick = () => { nav++; load(); };
document.getElementById('backButton').onclick = () => { nav--; load(); };