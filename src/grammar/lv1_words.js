/* =====================================================================
   Studiare — слова для проверки уровня: en, it, de, fr, es
   LEVEL_WORDS[lang] = { A1, A2, B1, B2, C1 }, по 14 слов: [слово, перевод, заметка?]
   В de существительные с артиклем в самом слове; в it/fr/es артикль — в заметке.
   ===================================================================== */
(() => {
  'use strict';

  LEVEL_WORDS.en = {
    A1: [
      ['apple', 'яблоко'], ['chair', 'стул'], ['kitchen', 'кухня'], ['sister', 'сестра'],
      ['morning', 'утро'], ['cheap', 'дешёвый'], ['swim', 'плавать', 'swam — swum'], ['red', 'красный'],
      ['hungry', 'голодный'], ['shop', 'магазин', 'амер. store'], ['window', 'окно'], ['sleep', 'спать', 'slept — slept'],
      ['cold', 'холодный'], ['Monday', 'понедельник', 'всегда с большой буквы'],
    ],
    A2: [
      ['borrow', 'брать взаймы', 'borrow from — занять у'], ['journey', 'поездка'], ['neighbour', 'сосед', 'амер. neighbor'], ['healthy', 'здоровый'],
      ['luggage', 'багаж', 'неисчисляемое'], ['invite', 'приглашать'], ['pharmacy', 'аптека'], ['cloudy', 'облачный'],
      ['receipt', 'чек', 'p не читается'], ['boring', 'скучный'], ['celebrate', 'праздновать'], ['wallet', 'кошелёк'],
      ['lazy', 'ленивый'], ['upstairs', 'наверху'],
    ],
    B1: [
      ['achieve', 'достигать'], ['advice', 'совет', 'неисчисляемое: a piece of advice'], ['reliable', 'надёжный'], ['complain', 'жаловаться', 'complain about'],
      ['environment', 'окружающая среда'], ['improve', 'улучшать'], ['opportunity', 'возможность'], ['suggest', 'предлагать'],
      ['average', 'средний'], ['argument', 'спор'], ['grateful', 'благодарный'], ['behaviour', 'поведение', 'амер. behavior'],
      ['increase', 'увеличивать'], ['support', 'поддерживать'],
    ],
    B2: [
      ['reluctant', 'неохотный'], ['undermine', 'подрывать'], ['thorough', 'тщательный'], ['outcome', 'исход'],
      ['assess', 'оценивать'], ['consistent', 'последовательный'], ['deserve', 'заслуживать'], ['widespread', 'широко распространённый'],
      ['bias', 'предвзятость'], ['cope', 'справляться', 'cope with'], ['genuine', 'подлинный'], ['emerge', 'возникать'],
      ['feasible', 'осуществимый'], ['obstacle', 'препятствие'],
    ],
    C1: [
      ['ubiquitous', 'вездесущий'], ['meticulous', 'дотошный'], ['alleviate', 'облегчать'], ['scrutiny', 'пристальное изучение'],
      ['ambiguous', 'двусмысленный'], ['resilient', 'стойкий'], ['inevitable', 'неизбежный'], ['compelling', 'убедительный'],
      ['detrimental', 'пагубный'], ['endeavour', 'начинание', 'амер. endeavor'], ['discrepancy', 'расхождение'], ['cumbersome', 'громоздкий'],
      ['tentative', 'предварительный'], ['eloquent', 'красноречивый'],
    ],
  };

  LEVEL_WORDS.it = {
    A1: [
      ['mela', 'яблоко', 'la mela'], ['sedia', 'стул', 'la sedia'], ['cucina', 'кухня', 'la cucina'], ['sorella', 'сестра', 'la sorella'],
      ['mattina', 'утро', 'la mattina'], ['economico', 'дешёвый'], ['nuotare', 'плавать'], ['rosso', 'красный'],
      ['dormire', 'спать'], ['freddo', 'холодный', 'fa freddo — холодно'], ['negozio', 'магазин', 'il negozio'], ['finestra', 'окно', 'la finestra'],
      ['lunedì', 'понедельник', 'il lunedì'], ['fame', 'голод', 'la fame · ho fame — я голоден'],
    ],
    A2: [
      ['prestare', 'давать взаймы'], ['viaggio', 'путешествие', 'il viaggio'], ['vicino', 'сосед', 'il vicino di casa'], ['sano', 'здоровый'],
      ['bagaglio', 'багаж', 'il bagaglio'], ['invitare', 'приглашать'], ['farmacia', 'аптека', 'la farmacia'], ['nuvoloso', 'облачный'],
      ['scontrino', 'чек', 'lo scontrino'], ['noioso', 'скучный'], ['festeggiare', 'праздновать'], ['portafoglio', 'кошелёк', 'il portafoglio'],
      ['pigro', 'ленивый'], ['di sopra', 'наверху'],
    ],
    B1: [
      ['raggiungere', 'достигать'], ['consiglio', 'совет', 'il consiglio'], ['affidabile', 'надёжный'], ['lamentarsi', 'жаловаться', 'lamentarsi di — жаловаться на'],
      ['ambiente', 'окружающая среда', 'l’ambiente, м. р.'], ['migliorare', 'улучшать'], ['occasione', 'возможность', 'l’occasione, ж. р.'], ['suggerire', 'предлагать'],
      ['medio', 'средний'], ['litigare', 'ссориться'], ['grato', 'благодарный'], ['comportamento', 'поведение', 'il comportamento'],
      ['aumentare', 'увеличивать'], ['sostenere', 'поддерживать'],
    ],
    B2: [
      ['valutare', 'оценивать'], ['coerente', 'последовательный'], ['meritare', 'заслуживать'], ['diffuso', 'распространённый'],
      ['pregiudizio', 'предрассудок', 'il pregiudizio'], ['affrontare', 'противостоять', 'affrontare un problema — взяться за проблему'], ['autentico', 'подлинный'], ['ostacolo', 'препятствие', 'l’ostacolo, м. р.'],
      ['fattibile', 'осуществимый'], ['approfondire', 'углублять'], ['esito', 'исход', 'l’esito, м. р.'], ['accurato', 'тщательный', 'un lavoro accurato'],
      ['minacciare', 'угрожать'], ['svantaggio', 'недостаток', 'lo svantaggio'],
    ],
    C1: [
      ['onnipresente', 'вездесущий'], ['meticoloso', 'дотошный'], ['alleviare', 'облегчать'], ['ambiguo', 'двусмысленный'],
      ['inevitabile', 'неизбежный'], ['convincente', 'убедительный'], ['nefasto', 'пагубный'], ['discrepanza', 'расхождение', 'la discrepanza'],
      ['ingombrante', 'громоздкий'], ['provvisorio', 'временный'], ['eloquente', 'красноречивый'], ['sfumatura', 'оттенок', 'la sfumatura'],
      ['avvalersi', 'прибегать к', 'avvalersi di qualcosa'], ['lungimirante', 'дальновидный'],
    ],
  };

  LEVEL_WORDS.de = {
    A1: [
      ['der Apfel', 'яблоко', 'мн. die Äpfel'], ['der Stuhl', 'стул', 'мн. die Stühle'], ['die Küche', 'кухня', 'мн. die Küchen'], ['die Schwester', 'сестра', 'мн. die Schwestern'],
      ['der Morgen', 'утро'], ['billig', 'дешёвый'], ['schwimmen', 'плавать'], ['rot', 'красный'],
      ['schlafen', 'спать', 'du schläfst, er schläft'], ['kalt', 'холодный'], ['das Geschäft', 'магазин', 'мн. die Geschäfte'], ['das Fenster', 'окно', 'мн. die Fenster'],
      ['der Montag', 'понедельник', 'am Montag — в понедельник'], ['hungrig', 'голодный', 'ich habe Hunger — я голоден'],
    ],
    A2: [
      ['leihen', 'одалживать'], ['die Reise', 'поездка', 'мн. die Reisen'], ['der Nachbar', 'сосед', 'мн. die Nachbarn'], ['gesund', 'здоровый'],
      ['das Gepäck', 'багаж', 'только ед. ч.'], ['einladen', 'приглашать', 'er lädt ein'], ['die Apotheke', 'аптека', 'мн. die Apotheken'], ['bewölkt', 'облачный'],
      ['die Quittung', 'квитанция', 'мн. die Quittungen'], ['langweilig', 'скучный'], ['feiern', 'праздновать'], ['die Geldbörse', 'кошелёк', 'мн. die Geldbörsen'],
      ['faul', 'ленивый'], ['oben', 'наверху'],
    ],
    B1: [
      ['erreichen', 'достигать'], ['der Rat', 'совет', 'einen Rat geben — дать совет'], ['zuverlässig', 'надёжный'], ['sich beschweren', 'жаловаться', 'sich über etwas beschweren'],
      ['die Umwelt', 'окружающая среда'], ['verbessern', 'улучшать'], ['die Gelegenheit', 'возможность', 'мн. die Gelegenheiten'], ['vorschlagen', 'предлагать', 'er schlägt vor'],
      ['durchschnittlich', 'средний'], ['der Streit', 'ссора'], ['dankbar', 'благодарный'], ['das Verhalten', 'поведение'],
      ['erhöhen', 'повышать'], ['unterstützen', 'поддерживать'],
    ],
    B2: [
      ['zögern', 'колебаться'], ['gründlich', 'тщательный'], ['die Auswirkung', 'последствие', 'мн. die Auswirkungen'], ['beurteilen', 'оценивать'],
      ['widersprechen', 'возражать', 'jemandem widersprechen'], ['verdienen', 'заслуживать', 'также «зарабатывать»'], ['verbreitet', 'распространённый'], ['das Vorurteil', 'предрассудок', 'мн. die Vorurteile'],
      ['bewältigen', 'справляться'], ['glaubwürdig', 'достоверный'], ['die Herausforderung', 'вызов', 'трудная задача'], ['machbar', 'осуществимый'],
      ['das Hindernis', 'препятствие', 'мн. die Hindernisse'], ['nachhaltig', 'устойчивый', 'о развитии, экологии'],
    ],
    C1: [
      ['allgegenwärtig', 'вездесущий'], ['akribisch', 'дотошный'], ['lindern', 'облегчать'], ['mehrdeutig', 'неоднозначный'],
      ['unvermeidlich', 'неизбежный'], ['stichhaltig', 'веский', 'ein stichhaltiges Argument'], ['verheerend', 'разрушительный'], ['die Abweichung', 'отклонение', 'мн. die Abweichungen'],
      ['umständlich', 'хлопотный'], ['vorläufig', 'предварительный'], ['redegewandt', 'красноречивый'], ['die Wechselwirkung', 'взаимодействие', 'мн. die Wechselwirkungen'],
      ['vorausschauend', 'дальновидный'], ['erörtern', 'обсуждать', 'подробно, по пунктам'],
    ],
  };

  LEVEL_WORDS.fr = {
    A1: [
      ['pomme', 'яблоко', 'la pomme'], ['chaise', 'стул', 'la chaise'], ['cuisine', 'кухня', 'la cuisine'], ['sœur', 'сестра', 'la sœur'],
      ['matin', 'утро', 'le matin'], ['bon marché', 'дешёвый', 'не изменяется'], ['nager', 'плавать'], ['rouge', 'красный'],
      ['dormir', 'спать'], ['froid', 'холодный', 'il fait froid — холодно'], ['magasin', 'магазин', 'le magasin'], ['fenêtre', 'окно', 'la fenêtre'],
      ['lundi', 'понедельник', 'le lundi'], ['faim', 'голод', 'la faim · j’ai faim — я голоден'],
    ],
    A2: [
      ['emprunter', 'брать взаймы', 'emprunter à quelqu’un'], ['voyage', 'путешествие', 'le voyage'], ['voisin', 'сосед', 'le voisin, la voisine'], ['sain', 'здоровый'],
      ['bagages', 'багаж', 'les bagages, м. р.'], ['inviter', 'приглашать'], ['pharmacie', 'аптека', 'la pharmacie'], ['nuageux', 'облачный'],
      ['ticket de caisse', 'чек', 'le ticket de caisse'], ['ennuyeux', 'скучный'], ['fêter', 'праздновать'], ['portefeuille', 'кошелёк', 'le portefeuille'],
      ['paresseux', 'ленивый'], ['en haut', 'наверху'],
    ],
    B1: [
      ['atteindre', 'достигать'], ['conseil', 'совет', 'le conseil'], ['fiable', 'надёжный'], ['se plaindre', 'жаловаться', 'se plaindre de — жаловаться на'],
      ['environnement', 'окружающая среда', 'l’environnement, м. р.'], ['améliorer', 'улучшать'], ['occasion', 'возможность', 'l’occasion, ж. р.'], ['proposer', 'предлагать'],
      ['moyen', 'средний'], ['dispute', 'ссора', 'la dispute'], ['reconnaissant', 'благодарный'], ['comportement', 'поведение', 'le comportement'],
      ['augmenter', 'увеличивать'], ['soutenir', 'поддерживать'],
    ],
    B2: [
      ['hésiter', 'колебаться'], ['minutieux', 'тщательный'], ['enjeu', 'ставка', 'l’enjeu, м. р. — то, что на кону'], ['évaluer', 'оценивать'],
      ['contredire', 'противоречить'], ['mériter', 'заслуживать'], ['répandu', 'распространённый'], ['préjugé', 'предрассудок', 'le préjugé'],
      ['surmonter', 'преодолевать'], ['authentique', 'подлинный'], ['défi', 'вызов', 'le défi'], ['faisable', 'осуществимый'],
      ['entrave', 'помеха', 'l’entrave, ж. р.'], ['durable', 'устойчивый', 'le développement durable'],
    ],
    C1: [
      ['omniprésent', 'вездесущий'], ['pointilleux', 'придирчивый'], ['atténuer', 'смягчать'], ['ambigu', 'двусмысленный'],
      ['inéluctable', 'неизбежный'], ['pertinent', 'уместный'], ['néfaste', 'пагубный'], ['écart', 'расхождение', 'l’écart, м. р.'],
      ['encombrant', 'громоздкий'], ['provisoire', 'временный'], ['éloquent', 'красноречивый'], ['aléatoire', 'случайный'],
      ['clairvoyant', 'проницательный'], ['éprouver', 'испытывать', 'éprouver de la joie'],
    ],
  };

  LEVEL_WORDS.es = {
    A1: [
      ['manzana', 'яблоко', 'la manzana'], ['silla', 'стул', 'la silla'], ['cocina', 'кухня', 'la cocina'], ['hermana', 'сестра', 'la hermana'],
      ['mañana', 'утро', 'la mañana; также «завтра»'], ['barato', 'дешёвый'], ['nadar', 'плавать'], ['rojo', 'красный'],
      ['dormir', 'спать'], ['frío', 'холодный', 'hace frío — холодно'], ['tienda', 'магазин', 'la tienda'], ['ventana', 'окно', 'la ventana'],
      ['lunes', 'понедельник', 'el lunes'], ['hambre', 'голод', 'el hambre, ж. р. · tengo hambre'],
    ],
    A2: [
      ['prestar', 'давать взаймы'], ['viaje', 'поездка', 'el viaje'], ['vecino', 'сосед', 'el vecino, la vecina'], ['sano', 'здоровый'],
      ['equipaje', 'багаж', 'el equipaje'], ['invitar', 'приглашать'], ['farmacia', 'аптека', 'la farmacia'], ['nublado', 'облачный'],
      ['recibo', 'квитанция', 'el recibo'], ['aburrido', 'скучный', 'estar aburrido — скучать'], ['celebrar', 'праздновать'], ['cartera', 'кошелёк', 'la cartera; в Латинской Америке billetera'],
      ['perezoso', 'ленивый'], ['arriba', 'наверху'],
    ],
    B1: [
      ['lograr', 'достигать'], ['consejo', 'совет', 'el consejo'], ['fiable', 'надёжный'], ['quejarse', 'жаловаться', 'quejarse de — жаловаться на'],
      ['medio ambiente', 'окружающая среда', 'el medio ambiente'], ['mejorar', 'улучшать'], ['oportunidad', 'возможность', 'la oportunidad'], ['sugerir', 'предлагать'],
      ['promedio', 'среднее значение', 'el promedio'], ['discusión', 'спор', 'la discusión'], ['agradecido', 'благодарный'], ['comportamiento', 'поведение', 'el comportamiento'],
      ['aumentar', 'увеличивать'], ['apoyar', 'поддерживать'],
    ],
    B2: [
      ['vacilar', 'колебаться'], ['minucioso', 'тщательный'], ['plantear', 'поднимать (вопрос)', 'plantear una pregunta'], ['evaluar', 'оценивать'],
      ['contradecir', 'противоречить'], ['merecer', 'заслуживать'], ['extendido', 'распространённый'], ['prejuicio', 'предрассудок', 'el prejuicio'],
      ['superar', 'преодолевать'], ['auténtico', 'подлинный'], ['desafío', 'вызов', 'el desafío'], ['factible', 'осуществимый'],
      ['inconveniente', 'недостаток', 'el inconveniente'], ['sostenible', 'устойчивый', 'el desarrollo sostenible'],
    ],
    C1: [
      ['omnipresente', 'вездесущий'], ['quisquilloso', 'придирчивый'], ['paliar', 'смягчать'], ['ambiguo', 'двусмысленный'],
      ['ineludible', 'неизбежный'], ['contundente', 'веский', 'un argumento contundente'], ['nefasto', 'пагубный'], ['desfase', 'расхождение', 'el desfase'],
      ['engorroso', 'хлопотный'], ['provisional', 'временный'], ['elocuente', 'красноречивый'], ['matiz', 'оттенок', 'el matiz, мн. los matices'],
      ['perspicaz', 'проницательный'], ['sobrellevar', 'переносить (трудности)'],
    ],
  };
})();
