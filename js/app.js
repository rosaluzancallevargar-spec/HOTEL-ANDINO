let selectedRoomName = 'Estándar';
        let selectedPrice = 180;
        let reservations = [];

        // Número de Yape del hotel (cámbialo aquí y se actualiza en toda la página)
        const YAPE_NUMERO = "912 310 703";

        function mostrarNumeroYape() {
            document.querySelectorAll('.yape-num-text').forEach(el => el.textContent = YAPE_NUMERO);
        }

        function copiarNumeroYape() {
            const limpio = YAPE_NUMERO.replace(/\s/g, '');
            const btn = document.getElementById('btnCopiarYape');
            const ok = () => {
                btn.textContent = '¡Número copiado!';
                setTimeout(() => btn.textContent = 'Copiar número', 2000);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(limpio).then(ok).catch(() => {});
            } else {
                const t = document.createElement('textarea');
                t.value = limpio;
                document.body.appendChild(t);
                t.select();
                document.execCommand('copy');
                document.body.removeChild(t);
                ok();
            }
        }

        window.addEventListener('DOMContentLoaded', () => {
            mostrarNumeroYape();

            const saved = localStorage.getItem('hotel_andino_reservations');
            if (saved) {
                try {
                    reservations = JSON.parse(saved);
                } catch (e) {
                    reservations = [];
                }
            }
            renderTable();

            // Fecha de hoy automática (nunca una fecha pasada)
            actualizarMinimos();
            const ahora = new Date();
            ahora.setSeconds(0, 0);
            let inicio = new Date();
            inicio.setHours(14, 0, 0, 0);
            if (inicio <= ahora) {
                // Si ya pasaron las 2:00 PM, se propone la siguiente hora en punto
                inicio = new Date(ahora);
                inicio.setMinutes(0);
                inicio.setHours(inicio.getHours() + 1);
            }
            document.getElementById('checkinDate').value = formatDateTime(inicio);
            document.getElementById('quickTimeSelect').value =
                (inicio.getHours() === 14 && inicio.getMinutes() === 0) ? '14:00' : '';
            sincronizarSalida(true);
            calculateTotal();

            setInterval(actualizarMinimos, 60000);
        });

        // ---------- Utilidades de fecha ----------
        function formatDateOnly(date) {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        }

        function sumarDias(dateStr, n) {
            const [y, m, d] = dateStr.split('-').map(Number);
            return formatDateOnly(new Date(y, m - 1, d + n));
        }

        function actualizarMinimos() {
            const ahora = new Date();
            ahora.setSeconds(0, 0);
            document.getElementById('checkinDate').min = formatDateTime(ahora);
        }

        function mostrarAvisoFecha(msg) {
            const el = document.getElementById('avisoFecha');
            if (!msg) { el.style.display = 'none'; return; }
            el.textContent = msg;
            el.style.display = 'block';
            setTimeout(() => { el.style.display = 'none'; }, 5000);
        }

        // La salida siempre tiene la misma hora que la llegada
        function getCheckoutDateTime() {
            const inV = document.getElementById('checkinDate').value;
            const outD = document.getElementById('checkoutDate').value;
            if (!inV || !outD) return null;
            return `${outD}T${inV.split('T')[1]}`;
        }

        // Pone la salida al día siguiente (misma hora). Si "forzar" es false,
        // solo corrige cuando la fecha elegida es inválida.
        function sincronizarSalida(forzar) {
            const inV = document.getElementById('checkinDate').value;
            if (!inV) return;
            const out = document.getElementById('checkoutDate');
            const minSalida = sumarDias(inV.split('T')[0], 1);
            out.min = minSalida;
            if (forzar || !out.value || out.value < minSalida) {
                out.value = minSalida;
            }
        }

        function onCheckinChange() {
            const inp = document.getElementById('checkinDate');
            if (!inp.value) return;
            const ahora = new Date();
            ahora.setSeconds(0, 0);
            if (new Date(inp.value) < ahora) {
                inp.value = formatDateTime(ahora);
                mostrarAvisoFecha('No se puede elegir una fecha u hora que ya pasó. Se ajustó a la hora actual.');
            }
            sincronizarSalida(true);
            calculateTotal();
        }

        // Nombre: primera letra de cada palabra en mayúscula
        function capitalizarNombre(el) {
            const pos = el.selectionStart;
            el.value = el.value.replace(/(^|[\s\-'])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
            try { el.setSelectionRange(pos, pos); } catch (e) {}
        }

        function saveReservations() {
            localStorage.setItem('hotel_andino_reservations', JSON.stringify(reservations));
            renderTable();
        }

        function formatDateTime(date) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${year}-${month}-${day}T${hours}:${minutes}`;
        }

        function formatDisplayDate(dateStr) {
            if (!dateStr) return '-';
            const d = new Date(dateStr);
            if (isNaN(d)) return dateStr;
            return d.toLocaleString('es-PE', {
                year: 'numeric',
                month: 'short',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        function applyQuickTime(timeStr) {
            if (!timeStr) return;
            const inInput = document.getElementById('checkinDate');
            const base = inInput.value ? inInput.value.split('T')[0] : formatDateOnly(new Date());
            const candidato = new Date(`${base}T${timeStr}`);
            const ahora = new Date();
            if (candidato < ahora) {
                candidato.setDate(candidato.getDate() + 1);
                mostrarAvisoFecha('Esa hora ya pasó hoy, se pasó a mañana.');
            }
            inInput.value = formatDateTime(candidato);
            sincronizarSalida(true);
            calculateTotal();
        }

        function selectRoom(element, name, price) {
            document.querySelectorAll('.room-card').forEach(card => card.classList.remove('selected'));
            element.classList.add('selected');
            selectedRoomName = name;
            selectedPrice = price;
            calculateTotal();
        }

        function calculateTotal() {
            const inV = document.getElementById('checkinDate').value;
            const outD = document.getElementById('checkoutDate').value;

            if (inV && outD) {
                const [y1, m1, d1] = inV.split('T')[0].split('-').map(Number);
                const [y2, m2, d2] = outD.split('-').map(Number);
                const noches = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);

                if (noches >= 1) {
                    const cantidadHabitaciones = parseInt(document.getElementById('roomCount')?.value || '1', 10);
                    const total = noches * selectedPrice * cantidadHabitaciones;
                    const salida = formatDisplayDate(getCheckoutDateTime());

                    document.getElementById('nightCountLabel').innerText = `${noches} noche${noches > 1 ? 's' : ''} × ${cantidadHabitaciones} habitación${cantidadHabitaciones > 1 ? 'es' : ''} (${noches * 24} horas por noche) · Salida: ${salida}`;
                    document.getElementById('totalPrice').innerText = `S/ ${total}`;
                    document.getElementById('yapeModalPrice').innerText = `S/ ${total}`;
                    return total;
                }
            }

            document.getElementById('nightCountLabel').innerText = 'Selecciona fechas y horas válidas';
            document.getElementById('totalPrice').innerText = `S/ 0`;
            document.getElementById('yapeModalPrice').innerText = `S/ 0`;
            return 0;
        }

        function openYapeModal() {
            calculateTotal();
            document.getElementById('yapeModal').style.display = 'flex';
        }

        function closeYapeModal() {
            document.getElementById('yapeModal').style.display = 'none';
        }

        function generateReservation(e) {
            e.preventDefault();
            
            const total = calculateTotal();
            if (total <= 0) {
                alert("Por favor selecciona un rango de fechas y horas válido.");
                return;
            }

            const dni = document.getElementById('docId').value.trim();
            if (!/^\d{8}$/.test(dni)) {
                alert("El DNI debe tener exactamente 8 dígitos numéricos.");
                document.getElementById('docId').focus();
                return;
            }

            const ahora = new Date();
            ahora.setSeconds(0, 0);
            if (new Date(document.getElementById('checkinDate').value) < ahora) {
                alert("La fecha y hora de llegada ya pasó. Elige una fecha de hoy en adelante.");
                onCheckinChange();
                return;
            }

            const randomCode = 'HA-' + Math.floor(100000 + Math.random() * 900000);
            
            const newRes = {
                code: randomCode,
                name: document.getElementById('fullName').value.trim().replace(/(^|[\s\-'])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()),
                docId: document.getElementById('docId').value.trim(),
                email: document.getElementById('emailAddr').value.trim(),
                guests: document.getElementById('guestCount').value,
                room: selectedRoomName,
                roomCount: parseInt(document.getElementById('roomCount').value || '1', 10),
                checkinTime: document.getElementById('checkinDate').value,
                checkoutTime: getCheckoutDateTime(),
                total: total,
                status: 'PENDIENTE',
                checkedInAt: null
            };

            reservations.unshift(newRes);
            saveReservations();

            document.getElementById('resCodeDisplay').innerText = randomCode;
            document.getElementById('codeCheckin').value = randomCode;

            document.getElementById('qrcode').innerHTML = "";
            new QRCode(document.getElementById("qrcode"), {
                text: randomCode,
                width: 160,
                height: 160,
                colorDark : "#0f172a",
                colorLight : "#ffffff"
            });

            document.getElementById('qrModal').style.display = 'flex';
        }

        function closeModal() {
            document.getElementById('qrModal').style.display = 'none';
        }

        function processCheckIn(code) {
            const res = reservations.find(r => r.code.toUpperCase() === code.toUpperCase());
            const banner = document.getElementById('statusBanner');
            banner.style.display = 'block';

            if (res) {
                if (res.status === 'REGISTRADO') {
                    banner.className = 'status-msg status-error';
                    banner.innerText = `⚠️ El código ${res.code} ya realizó Check-in el ${formatDisplayDate(res.checkedInAt)}.`;
                } else {
                    res.status = 'REGISTRADO';
                    res.checkedInAt = new Date().toISOString();
                    saveReservations();

                    banner.className = 'status-msg status-success';
                    banner.innerText = `✅ Reserva validada y Check-in EXITOSO para ${res.name} (Código: ${res.code}). Habitación: ${res.room}. Entrada registrada a las ${formatDisplayDate(res.checkedInAt)}.`;
                }
            } else {
                banner.className = 'status-msg status-error';
                banner.innerText = "❌ Código no encontrado. Ingrese un código válido como HA-123456.";
            }
        }

        function validateCode() {
            const input = document.getElementById('codeCheckin').value.trim();
            if (!input) return;
            processCheckIn(input);
        }

        function renderTable() {
            const tbody = document.getElementById('reservationsTableBody');
            const empty = document.getElementById('emptyState');
            document.getElementById('resCountBadge').innerText = reservations.length;

            tbody.innerHTML = '';
            if (reservations.length === 0) {
                empty.style.display = 'block';
                return;
            }
            empty.style.display = 'none';

            reservations.forEach(r => {
                const tr = document.createElement('tr');
                const isChecked = r.status === 'REGISTRADO';

                tr.innerHTML = `
                    <td><strong style="color: var(--accent-orange);">${r.code}</strong></td>
                    <td>${r.name}</td>
                    <td>${r.docId}</td>
                    <td>${r.room}${r.roomCount > 1 ? ' × ' + r.roomCount + ' habitaciones' : ' (1 habitación)'}</td>
                    <td>${formatDisplayDate(r.checkinTime)}</td>
                    <td>${formatDisplayDate(r.checkoutTime)}</td>
                    <td>
                        <span class="status-badge ${isChecked ? 'badge-checked' : 'badge-pending'}">
                            ${isChecked ? 'Check-in Realizado' : 'Pendiente'}
                        </span>
                    </td>
                    <td>${isChecked ? formatDisplayDate(r.checkedInAt) : '-'}</td>
                    <td>
                        <button class="action-btn" ${isChecked ? 'disabled' : ''} onclick="processCheckIn('${r.code}')">
                            ${isChecked ? 'Completado' : 'Validar reserva'}
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        function clearAllData() {
            if (confirm("¿Estás seguro de que deseas borrar todos los registros del panel?")) {
                reservations = [];
                localStorage.removeItem('hotel_andino_reservations');
                renderTable();
            }
        }
