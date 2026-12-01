/* وضع «بناء المرافعة» لقضية أرامكو. الأدلة وأسماء الأطراف تنقرأ من data/cases/aramco-1958.js.
   القواعد والروابط مصاغة للتعليم من حجج القضية. q = قوة القطعة من 0 إلى 3 */
(function (root) {
  'use strict';
  function b(ar, en) { return { ar: ar, en: en }; }
  (root.BUILD_CASES = root.BUILD_CASES || {})['aramco-1958'] = {
    id: 'aramco-1958',
    short: { A: b('محامي الحكومة', 'For the government'), B: b('محامي أرامكو', 'For Aramco') },
    /* كلام الخصم لما يهاجم دليلًا: A = اللاعب مع الحكومة */
    evAttack: {
      A: {
        e1: b('المادة الأولى؟ هذا نصنا نحن، وفيه كلمة «التصدير» صريحة.', 'Article 1? That is our text, and it says “export” in plain words.'),
        e2: b('اتفاقية لم نوقّعها. كيف تصير دليلًا علينا؟', 'We never signed that agreement. How can it be evidence against us?'),
        e3: b('بيع النفط لمن يحمله عرف في السوق كله، ولا يثبت شيئًا.', 'Selling oil to whoever carries it is normal across the whole market. It proves nothing.'),
        e4: b('كتاب فقه قديم لا يتحدث عن امتيازات النفط.', 'An old book of jurisprudence that never mentions oil concessions.'),
        e5: b('هذا رأي خبيرنا نحن! شكرًا على تقديمه للمحكمة.', 'That is our own expert! Thank you for presenting it to the tribunal.')
      },
      B: {
        e1: b('المادة أمامنا كلها: لا بحر فيها ولا ناقلة.', 'The whole article is in front of us: no sea in it, and no tankers.'),
        e2: b('هذه اتفاقيتنا، وفيها مرسوم ملكي يلزم الجميع.', 'That is our agreement, and the royal decree behind it binds everyone.'),
        e3: b('هذا دليلنا: المشترون ينقلون، فالحق صار لغيركم.', 'That is our evidence: the buyers carry the oil, so the right passed to others.'),
        e4: b('هذا رأي خبيرنا نحن! شكرًا على تقديمه للمحكمة.', 'That is our own expert! Thank you for presenting it to the tribunal.'),
        e5: b('خبير اختارته أرامكو، فطبيعي أن يوافقها.', 'An expert picked by Aramco naturally agrees with Aramco.')
      }
    },
    hearings: [
      {
        key: 'scope', q: b('هل يشمل امتياز 1933 نقل النفط بحرًا؟', 'Does the 1933 concession cover shipping oil by sea?'),
        A: {
          rules: [
            { id: 'r1', q: 3, t: b('ما يقيّد سيادة الدولة يُفسَّر تفسيرًا ضيقًا، ولا يثبت ضمنيًا.', 'Limits on a state’s sovereignty are read narrowly and are never implied.'), why: b('قاعدة تفسير دقيقة تجيب عن سؤال الجلسة نفسه.', 'A precise rule of interpretation that answers the hearing’s exact question.'), atk: b('سيادة؟ الدولة وقّعت العقد بإرادتها، والتوقيع من السيادة.', 'Sovereignty? The state signed freely, and signing is an act of sovereignty.') },
            { id: 'r2', q: 2, t: b('العبرة بما قصده الطرفان وقت التوقيع.', 'What matters is what the parties meant when they signed.'), why: b('قاعدة صحيحة، لكن إثبات القصد بعد عشرين سنة أصعب من إثبات النص.', 'A valid rule, but proving intent after twenty years is harder than proving the text.'), atk: b('كيف يُعرف ما دار في الأذهان سنة 1933؟', 'How can anyone know what was on their minds in 1933?') },
            { id: 'r3', q: 1, t: b('من يملك النفط يقرر كيف يُنقل.', 'Whoever owns the oil decides how it travels.'), why: b('فكرة الملكية مفهومة، لكنها تقفز فوق عقد موقّع.', 'The idea of ownership makes sense, but it jumps over a signed contract.'), atk: b('المالك نفسه منح هذا الحق بعقد. فأين العقد من هذا الكلام؟', 'The owner granted this right by contract. Where is the contract in this argument?') },
            { id: 'r4', q: 0, t: b('الشركة التي تربح كثيرًا عليها أن تتنازل قليلًا.', 'A company that earns a lot should give up a little.'), why: b('رأي في العدل وليس قاعدة قانونية.', 'An opinion about fairness, not a legal rule.'), atk: b('الربح ليس مخالفة، ولا توجد قاعدة تعاقب عليه.', 'Profit is no offense, and no rule punishes it.') }
          ],
          ev: { e1: 3, e2: 1, e3: 1, e4: 0, e5: 0 },
          links: [
            { id: 'l1', q: 3, r: ['r1'], e: ['e1'], t: b('المادة تذكر النقل والتصدير ولا تذكر البحر، وحق يقيّد السيادة يحتاج نصًا واضحًا، فلا يثبت بالسكوت.', 'The article names transport and export but not the sea, and a right that limits sovereignty needs clear words; silence is not enough.') },
            { id: 'l2', q: 2, r: ['r2'], e: ['e1'], t: b('سنة 1933 لم يكن احتكار النقل إلى العالم كله متصورًا، ولو قُصد لكُتب في المادة.', 'In 1933 nobody pictured a monopoly on shipping to the whole world; had they meant it, the article would say so.') },
            { id: 'l3', q: 1, r: ['r3', 'r4'], e: ['e2'], t: b('الاتفاقية الجديدة تنفع البلد، والنفع يكفي لتقديمها على القديم.', 'The new agreement benefits the country, and benefit is enough to put it first.') },
            { id: 'l4', q: 0, r: [], e: [], t: b('ما دام النص ساكتًا فالامتياز كله باطل.', 'Since the text is silent, the whole concession is void.') }
          ]
        },
        B: {
          rules: [
            { id: 'r1', q: 3, t: b('ألفاظ العقد تُفهم بمعناها المعتاد في مجالها.', 'Contract words carry their usual meaning in their field.'), why: b('قاعدة تفسير تنطلق من النص وتجيب عن سؤال الجلسة.', 'A rule of interpretation that starts from the text and answers the hearing’s question.'), atk: b('المعنى المعتاد؟ ولماذا لم يُكتب البحر إذا كان معتادًا؟', 'Usual meaning? If it was so usual, why was the sea left out?') },
            { id: 'r2', q: 2, t: b('العقود يجب الوفاء بها كما كُتبت.', 'Contracts must be honored as written.'), why: b('مبدأ صحيح، لكنه لا يقول هل كُتب النقل البحري أصلًا.', 'A sound principle, but it doesn’t say whether sea transport was written at all.'), atk: b('نحن نفي بما كُتب، والبحر لم يُكتب.', 'We honor what was written, and the sea was not written.') },
            { id: 'r3', q: 1, t: b('من استثمر سنين طويلة تُحمى ثقته.', 'Years of investment deserve protection.'), why: b('فكرة الثقة مفهومة، لكن الاستثمار وحده لا يثبت حقًا.', 'Trust is an understandable idea, but investment alone proves no right.'), atk: b('الاستثمار لا يضيف كلمات إلى العقد.', 'Investment adds no words to a contract.') },
            { id: 'r4', q: 0, t: b('قانون بلد الشركة هو الذي يحكم النزاع.', 'The law of the company’s home country governs the dispute.'), why: b('خطأ: اتفاق التحكيم يحيل إلى النظام السعودي.', 'Wrong: the arbitration agreement refers to Saudi law.'), atk: b('اتفاق التحكيم يحيل إلى النظام السعودي، لا إلى قانون بلدكم.', 'The arbitration agreement refers to Saudi law, not to the law of your country.') }
          ],
          ev: { e1: 3, e2: 1, e3: 1, e4: 0, e5: 1 },
          links: [
            { id: 'l1', q: 3, r: ['r1'], e: ['e1'], t: b('النقل والحمل والتصدير كلمات تُقرأ معًا، والتصدير في صناعة النفط يشمل إيصاله إلى الأسواق الخارجية.', 'Transport, carry away and export are read together, and in the oil industry export includes delivery to foreign markets.') },
            { id: 'l2', q: 2, r: ['r2'], e: ['e1'], t: b('الطرفان وقّعا على حق حصري، ومن التزم بعقد لا ينقص منه وحده.', 'Both parties signed an exclusive right, and whoever is bound by a contract cannot shrink it alone.') },
            { id: 'l3', q: 1, r: ['r3'], e: ['e3', 'e5'], t: b('أرامكو تبيع كميات كبيرة منذ سنين، فهي الأولى بتحديد النقل.', 'Aramco has sold huge amounts for years, so it should decide on transport.') },
            { id: 'l4', q: 0, r: [], e: [], t: b('النفط لا يملكه أحد، فلا يحق لغير أرامكو نقله.', 'Nobody owns the oil, so nobody but Aramco may carry it.') }
          ]
        }
      },
      {
        key: 'binding', q: b('هل تلزم اتفاقية أوناسيس شركة أرامكو؟', 'Does the Onassis agreement bind Aramco?'),
        A: {
          rules: [
            { id: 'r1', q: 3, t: b('اتفاق التحكيم يحيل إلى النظام السعودي، والمرسوم الملكي من أدواته.', 'The arbitration agreement refers to Saudi law, and royal decrees are part of it.'), why: b('تبدأ من القانون الذي اختاره الطرفان، وهذا أقوى أساس.', 'It starts from the law both parties chose, the strongest footing there is.'), atk: b('المرسوم صادق على عقد تجاري، ولم يحوّله إلى نظام عام.', 'The decree approved a commercial contract; it did not turn it into general law.') },
            { id: 'r2', q: 2, t: b('العقد الإداري يجوز للدولة تعديله للمصلحة العامة.', 'A state may change an administrative contract in the public interest.'), why: b('نظرية معروفة، لكنها فرنسية الأصل وتحتاج إثبات أنها من النظام السعودي.', 'A known theory, but French in origin; it must be shown to be part of Saudi law.'), atk: b('هذه نظرية فرنسية، وأين نصها في النظام السعودي؟', 'That is a French theory. Where is it in Saudi law?') },
            { id: 'r3', q: 1, t: b('قرار الدولة ذات السيادة نهائي لا يراجعه محكّم.', 'A sovereign state’s decision is final and no arbitrator may review it.'), why: b('تناقض قبول الحكومة للتحكيم في اتفاق 1955.', 'It contradicts the government’s own acceptance of arbitration in 1955.'), atk: b('الحكومة قبلت التحكيم سنة 1955، فلماذا نحن هنا؟', 'The government accepted arbitration in 1955. Why else are we here?') },
            { id: 'r4', q: 0, t: b('صاحب الخبرة والأسطول الكبير أولى بالنقل.', 'The one with the experience and the big fleet should do the shipping.'), why: b('الخبرة سبب تجاري، وليست أساسًا للإلزام.', 'Experience is a business reason, not a legal basis for binding anyone.'), atk: b('نناقش من يملك الحق، لا من يملك سفنًا أكثر.', 'The question is who holds the right, not who owns more ships.') }
          ],
          ev: { e1: 1, e2: 3, e3: 1, e4: 2, e5: 0 },
          links: [
            { id: 'l1', q: 3, r: ['r1'], e: ['e2'], t: b('الاتفاقية صودق عليها بمرسوم ملكي، فلها قوة النظام، وتلزم شركات الامتياز العاملة في المملكة.', 'A royal decree approved the agreement, so it has the force of law and binds the concession companies working in the Kingdom.') },
            { id: 'l2', q: 2, r: ['r2'], e: ['e2'], t: b('الاتفاقية تنظم النقل لمصلحة عامة: أسطول وطني وتدريب بحّارة، وهذا ما يجيزه العقد الإداري.', 'The agreement regulates shipping for the public good, a national fleet and trained sailors, which an administrative contract allows.') },
            { id: 'l3', q: 2, r: ['r1'], e: ['e4'], t: b('المذهب المعمول به لا يجعل المعادن السائلة ملكًا بالإقطاع، فلا ينشأ حق مكتسب يمنع التنظيم.', 'The applicable school does not let a grant create ownership of liquid minerals, so no acquired right blocks regulation.') },
            { id: 'l4', q: 0, r: [], e: [], t: b('الحكومة قررت، وهذا يكفي.', 'The government decided, and that is enough.') }
          ]
        },
        B: {
          rules: [
            { id: 'r1', q: 3, t: b('العقد لا يُلزم من لم يكن طرفًا فيه، ولا يُعدَّل بغير رضا طرفيه.', 'A contract binds only its parties and changes only with their consent.'), why: b('من أوضح قواعد العقود، وتجيب عن سؤال الجلسة مباشرة.', 'One of the clearest rules of contract, and it answers the question directly.'), atk: b('هذه ليست عقدًا عاديًا، بل اتفاقية صادق عليها مرسوم ملكي.', 'This is no ordinary contract; a royal decree approved it.') },
            { id: 'r2', q: 2, t: b('الوفاء بالعقود أصل في الشريعة والنظام السعودي.', 'Keeping contracts is a foundation of Islamic and Saudi law.'), why: b('مبدأ قوي من القانون المختار، لكنه عام ويحتاج نصًا يسنده.', 'A strong principle from the chosen law, but general; it needs a text behind it.'), atk: b('والوفاء باتفاقية الدولة مع أوناسيس أيضًا واجب.', 'Then the state must also keep its agreement with Onassis.') },
            { id: 'r3', q: 1, t: b('الشريك يُستشار قبل أن يتغير عليه شيء.', 'A partner should be consulted before anything changes.'), why: b('اللياقة ليست شرطًا قانونيًا ما لم يذكرها العقد.', 'Courtesy is not a legal condition unless the contract says so.'), atk: b('أي مادة تشترط الاستشارة؟', 'Which article requires consultation?') },
            { id: 'r4', q: 0, t: b('من لا يثق به السوق لا يصح التعاقد معه.', 'Nobody should contract with someone the market distrusts.'), why: b('كلام عن الشخص وليس عن القانون.', 'This is about the person, not the law.'), atk: b('هذه شائعات، وليست قاعدة.', 'That is rumor, not a rule.') }
          ],
          ev: { e1: 2, e2: 3, e3: 1, e4: 0, e5: 2 },
          links: [
            { id: 'l1', q: 3, r: ['r1'], e: ['e2'], t: b('اتفاقية أوناسيس عقد مع طرف ثالث يشمل حتى المشترين، فلا تمس حقًا سابقًا دون موافقة صاحبه.', 'The Onassis agreement is a contract with a third party that reaches even the buyers, so it cannot touch an earlier right without its holder’s consent.') },
            { id: 'l2', q: 2, r: ['r2'], e: ['e1', 'e5'], t: b('الامتياز مشروع وملزم كما وُقّع، والوفاء به تطبيق للقانون الذي اختاره الطرفان.', 'The concession is lawful and binding as signed, and honoring it applies the law the parties chose.') },
            { id: 'l3', q: 3, r: ['r1'], e: ['e1'], t: b('الامتياز هو القانون الأساسي للطرفين، والدولة بسيادتها تملك أن تلتزم به، فلا تعدّله وحدها.', 'The concession is the parties’ fundamental law; a sovereign state can bind itself to it and so cannot change it alone.') },
            { id: 'l4', q: 0, r: [], e: [], t: b('الاتفاقية لم تُعرض على أرامكو، فهي باطلة تلقائيًا.', 'Aramco was not shown the agreement, so it is automatically void.') }
          ]
        }
      },
      {
        key: 'sales', q: b('هل بيع النفط لمشترين ينقلونه بأنفسهم تنازل عن الحق؟', 'Does selling oil to buyers who carry it themselves give up the right?'),
        A: {
          rules: [
            { id: 'r1', q: 3, t: b('من تنازل عن حقه لغيره لا يتمسك به.', 'Whoever hands a right to others can no longer rely on it.'), why: b('تقلب سلاح الخصم وتجيب عن سؤال الجلسة.', 'It turns the opponent’s weapon around and answers the question.'), atk: b('التنازل لا يُفترض. أين الورقة التي تثبته؟', 'Giving up a right is never presumed. Where is the paper that proves it?') },
            { id: 'r2', q: 2, t: b('الحق الحصري يمارسه صاحبه بنفسه.', 'An exclusive right is exercised by its own holder.'), why: b('قريبة من المطلوب، لكن صاحب الحق قد يمارسه عن طريق غيره.', 'Close, but a holder may also exercise a right through others.'), atk: b('وهل يحمل صاحب الحق النفط على كتفه؟ نمارسه بطريقتنا.', 'Must the holder carry oil on his shoulders? We exercise it our way.') },
            { id: 'r3', q: 1, t: b('المصلحة الوطنية تُقدَّم عند الشك.', 'When in doubt, the national interest comes first.'), why: b('المصلحة تقوّي الحجة ولا تقوم وحدها مقام القاعدة.', 'Interest strengthens an argument but cannot replace a rule.'), atk: b('أي شك؟ النص موجود، والمصلحة لا تمحوه.', 'What doubt? The text exists, and interest does not erase it.') },
            { id: 'r4', q: 0, t: b('الشركات الكبرى لا يُؤخذ بكلامها.', 'Big companies should not be believed.'), why: b('طعن في الخصم بدل الرد على حجته.', 'An attack on the opponent instead of an answer to the argument.'), atk: b('المطلوب رد على حجتنا، لا على حجم شركتنا.', 'Answer our argument, not the size of our company.') }
          ],
          ev: { e1: 1, e2: 1, e3: 3, e4: 0, e5: 0 },
          links: [
            { id: 'l1', q: 3, r: ['r1'], e: ['e3'], t: b('المشترون يختارون الناقلات بأنفسهم، أي أن النقل صار لطرف ثالث، فلا وجه للتمسك به الآن.', 'The buyers choose the tankers themselves, so transport passed to a third party and cannot be claimed now.') },
            { id: 'l2', q: 2, r: ['r2'], e: ['e3'], t: b('أرامكو لا تنقل النفط المبيع بنفسها، فالحصرية التي تتمسك بها لا تمارسها.', 'Aramco does not carry the oil it sells, so it does not exercise the exclusivity it claims.') },
            { id: 'l3', q: 1, r: ['r3'], e: ['e2'], t: b('الأسطول السعودي أنفع للبلد من ناقلات المشترين، والمصلحة ترجّحه.', 'A Saudi fleet serves the country better than the buyers’ tankers, and that interest decides it.') },
            { id: 'l4', q: 0, r: [], e: [], t: b('إذا كان الامتياز غامضًا فليُلغَ كله.', 'If the concession is unclear, cancel all of it.') }
          ]
        },
        B: {
          rules: [
            { id: 'r1', q: 3, t: b('عرف التجارة يفسّر طريقة ممارسة الحق.', 'Trade custom explains how a right is exercised.'), why: b('تعيد تفسير الواقعة نفسها بدل إنكارها.', 'It reinterprets the fact itself instead of denying it.'), atk: b('العرف لا يعلو على نص العقد.', 'Custom does not outrank the contract’s text.') },
            { id: 'r2', q: 2, t: b('ما لم يمنعه العقد جائز للطرفين.', 'What the contract does not forbid is allowed.'), why: b('تحتكم إلى النص، لكنها لا تشرح لماذا لا يُعد البيع تنازلًا.', 'It relies on the text but doesn’t explain why selling is not giving up the right.'), atk: b('عدم المنع شيء، والتخلي عن الحق شيء آخر.', 'Not being forbidden is one thing; giving up a right is another.') },
            { id: 'r3', q: 1, t: b('ما سُكت عنه سنين صار مقبولًا.', 'What was left unchallenged for years became accepted.'), why: b('السكوت لا يُسقط حقًا تلقائيًا ولا ينشئه.', 'Silence does not automatically end a right or create one.'), atk: b('السكوت ليس موافقة.', 'Silence is not consent.') },
            { id: 'r4', q: 0, t: b('ما بين الشركة وعملائها لا يخص أحدًا.', 'What happens between a company and its customers is nobody’s business.'), why: b('تتجاهل أن النزاع عن حق في عقد مع الدولة.', 'It ignores that the dispute is about a right in a contract with the state.'), atk: b('يخصنا لأن النفط من أرضنا وبعقد معنا.', 'It is our business: the oil is from our land, under a contract with us.') }
          ],
          ev: { e1: 2, e2: 1, e3: 3, e4: 0, e5: 0 },
          links: [
            { id: 'l1', q: 3, r: ['r1'], e: ['e3'], t: b('البيع لمشترٍ يحمل النفط بناقلته عرف معتاد في تجارة النفط، فهو ممارسة للحق وليس تنازلًا عنه.', 'Selling to a buyer who carries the oil in their own tanker is normal in the oil trade, so it exercises the right rather than giving it up.') },
            { id: 'l2', q: 2, r: ['r2'], e: ['e1', 'e3'], t: b('الامتياز لا يمنع البيع وترك النقل للمشتري، فاختيار هذه الطريقة لا يخالفه.', 'The concession does not forbid selling and leaving transport to the buyer, so choosing that way does not breach it.') },
            { id: 'l3', q: 1, r: ['r3'], e: ['e3'], t: b('هذا الترتيب قائم منذ سنين، ولم يُعترض عليه إلا بعد اتفاقية أوناسيس.', 'This arrangement has stood for years, and nobody objected until the Onassis agreement.') },
            { id: 'l4', q: 0, r: [], e: [], t: b('حتى لو كان تنازلًا فلا شأن للحكومة به.', 'Even if it was giving up the right, it is no concern of the government.') }
          ]
        }
      }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
