window.onload = function () {

    function initMap() {
        const mapElement = document.getElementById('map');
        if (!mapElement) return;

        const hseCoords = [37.40972356300949, 55.8031966231439];

        const map = new ol.Map({
            target: 'map',
            layers: [
                new ol.layer.Tile({
                    source: new ol.source.OSM()
                })
            ],
            view: new ol.View({
                center: ol.proj.fromLonLat(hseCoords),
                zoom: 16
            })
        });

        const marker = new ol.Feature({
            geometry: new ol.geom.Point(ol.proj.fromLonLat(hseCoords))
        });

        marker.setStyle(new ol.style.Style({
            image: new ol.style.Circle({
                radius: 8,
                fill: new ol.style.Fill({ color: '#b00020' }),
                stroke: new ol.style.Stroke({ color: '#fff', width: 2 })
            })
        }));

        const vectorSource = new ol.source.Vector({ features: [marker] });
        const vectorLayer = new ol.layer.Vector({ source: vectorSource });
        map.addLayer(vectorLayer);
    }

    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-text');
    const sendBtn = document.getElementById('btn-send');
    const voiceBtn = document.getElementById('btn-voice');

    function addMessage(text, sender, audioUrl = null) {
        if (!chatMessages) return;

        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-message ${sender}`;

        if (audioUrl) {
            const audioElement = document.createElement('audio');
            audioElement.controls = true;
            audioElement.src = audioUrl;
            msgDiv.appendChild(audioElement);
        } else {
            msgDiv.textContent = text;
        }

        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function getBotReply(userText) {
        const text = userText.toLowerCase();

        if (text.includes('привет') || text.includes('здравствуй')) {
            return 'Привет! Я гном в железной коробке, отвечаю на вопросы. Задавай!';
        }
        if (text.includes('вшэ') || text.includes('университет')) {
            return 'Вышка супер! Мне выделили целую коробку.';
        }
        if (text.includes('карта') || text.includes('адрес') || text.includes('где')) {
            return 'Я живу в коробке в МИЭМе, это в Стогино! Посмотри интерактивную карту внизу.';
        }
        if (text.includes('голос') || text.includes('микрофон')) {
            return 'Ого, голосовое! Мне не слышно из моей коробки, но если напишешь вопрос - отвечу!';
        }

        const randomReplies = [
            'Интересный вопрос! Я подумаю над этим, обустраивая свою коробку.',
            'Я всего лишь гном в коробке, но постараюсь помочь.',
            'Моя коробка очень удобная, спасибо Вышке!',
            'Здорово! Ты тоже хочешь в коробку?'
        ];
        const randomIndex = Math.floor(Math.random() * randomReplies.length);
        return randomReplies[randomIndex] + " Бип Буп.";
    }

    if (sendBtn) {
        sendBtn.addEventListener('click', function () {
            const text = chatInput.value.trim();
            if (text === '') return;

            addMessage(text, 'user');
            chatInput.value = '';

            setTimeout(() => {
                const reply = getBotReply(text);
                addMessage(reply, 'bot');
            }, 1000);
        });
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                sendBtn.click();
            }
        });
    }

    let mediaRecorder;
    let audioChunks = [];
    let isRecording = false;

    if (voiceBtn) {
        voiceBtn.addEventListener('click', async function () {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                alert('Ваш браузер не поддерживает запись аудио.');
                return;
            }

            if (!isRecording) {
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    mediaRecorder = new MediaRecorder(stream);

                    mediaRecorder.ondataavailable = event => {
                        audioChunks.push(event.data);
                    };

                    mediaRecorder.onstop = () => {
                        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                        const audioUrl = URL.createObjectURL(audioBlob);
                        audioChunks = [];

                        addMessage('', 'user', audioUrl);

                        setTimeout(() => {
                            addMessage('Крутое голосовое! Но я гном в глухой коробке и понимаю только текст. Напиши мне!', 'bot');
                        }, 1000);
                    };

                    mediaRecorder.start();
                    isRecording = true;
                    voiceBtn.textContent = 'Стоп';
                    voiceBtn.style.backgroundColor = '#b00020';
                } catch (err) {
                    alert('Не удалось получить доступ к микрофону: ' + err.message);
                }
            } else {
                mediaRecorder.stop();
                mediaRecorder.stream.getTracks().forEach(track => track.stop());
                isRecording = false;
                voiceBtn.textContent = 'Голос';
                voiceBtn.style.backgroundColor = '#002d72';
            }
        });
    }

    initMap();
};
