import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { reservationEndpoint, sendReservation } from "./reservation.js";
import { usePageMotion } from "./usePageMotion.js";

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}.webp`;
const receptionAddress = "台北市大安區安和路二段171巷16號";
const receptionMap = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(receptionAddress)}`;
const reservationPhone = "2231-8888";
const reservationDial = "tel:+886222318888";

const artSizes = {
  "area-map": [1465, 1465],
  "chang-cutout": [409, 736],
  "city-transition": [1000, 90],
  "cloud-house": [634, 622],
  "collection-dunmu": [634, 922],
  "collection-dunyang": [634, 922],
  "collection-guixiang": [634, 922],
  "developer-art": [727, 904],
  "developer-street": [1051, 470],
  "dunan-wordmark": [241, 551],
  "dunhua-intro": [746, 170],
  "dunhua-quote": [1017, 177],
  "dunmu": [634, 623],
  "dunyang": [634, 623],
  "food-hall": [634, 622],
  "forest-villa": [634, 622],
  "guixiang": [634, 623],
  "hero-copy": [685, 381],
  "metro-tower": [960, 640],
  "opening-verse": [572, 121],
  "plaque-frame": [776, 257],
  "plaque-subtitle": [478, 51],
  "plaque-title": [475, 94],
  "pure-architecture": [634, 623],
  "reserve-button": [356, 97],
  "shen-cutout": [450, 713],
  "songgao": [634, 623],
  "tanaka-cutout": [428, 705],
  "transit-rail": [1004, 3],
  "transit-stop-1": [306, 333],
  "transit-stop-2": [306, 333],
  "transit-stop-3": [306, 333],
  "university": [960, 657],
  "zhirenai": [634, 623],
};

function Art({ name, alt = "", className = "", eager = false, reveal = false }) {
  const [width, height] = artSizes[name];
  return (
    <img width={width} height={height} className={className} src={asset(name)} alt={alt}
      data-reveal={reveal ? "rise" : undefined}
      loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}

function Landscape({ name, alt, height, priority = false }) {
  return (
    <img className="landscape" src={asset(name)}
      srcSet={`${asset(name + "-small")} 960w, ${asset(name)} 1920w`}
      sizes="100vw" width="1920" height={height} alt={alt}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
      decoding="async" />
  );
}

const collection = [
  ["collection-dunmu", "敦睦"],
  ["collection-guixiang", "璞園貴象"],
  ["collection-dunyang", "敦仰"],
];

const team = [
  {
    portrait: "shen-cutout",
    name: "沈中怡",
    studio: "中怡設計",
    motto: ["以國際視野觀照城市，", "以人的尺度回應空間。"],
    bio: "在於從「人」與「環境」出發，透過尺度、光影、材質、動線與環境關係，建立空間的秩序與情感；保有與土地、城市及生活相連的溫度。",
    credits: "安永心食館、元利森活莊園、奇妍出雲…等",
    work: [["food-hall", "安永心食館"], ["forest-villa", "元利森活莊園"], ["cloud-house", "奇妍出雲"]],
  },
  {
    portrait: "chang-cutout",
    name: "張盈智",
    studio: "築遠工程",
    motto: ["讓看不見的力量，", "成就看得見的建築之美。"],
    bio: "以「結構設計即是藝術」為信仰的張盈智，他認為安全只是建築的起點，真正的結構美學，是讓力學、材料、空間與建築形式彼此成就。",
    credits: "碧湖畔、勤美之森、璞園信義、至仁愛、雲門舞集淡水藝術教育園區、敦睦、璞松高、璞園貴象、方念拾山…等。",
    work: [["dunmu", "敦睦"], ["guixiang", "璞園貴象"], ["songgao", "璞松高"]],
    reverse: true,
  },
  {
    portrait: "tanaka-cutout",
    name: "田中純夫",
    studio: "田中建築",
    motto: ["以職人的堅持，", "守住建築的品質。"],
    bio: "田中純夫，於日本竹中工務店歷練38年，所堅持的，不是「把建築蓋好」而已，而是以日本職人精神、嚴謹工法與第三方獨立查核，把品質落實到每一道工序。",
    credits: "醇建築、貴象、勤美璞真、至仁愛、敦仰、仰哲…等",
    work: [["zhirenai", "至仁愛"], ["dunyang", "敦仰"], ["pure-architecture", "醇建築"]],
  },
];

function Gallery({ works, builtInLabels = false }) {
  return (
    <div className={`gallery${builtInLabels ? " gallery--collection" : ""}`} data-reveal="gallery">
      {works.map(([name, label]) => (
        <figure key={name}>
          <Art name={name} alt={builtInLabels ? label : ""} />
          {!builtInLabels && <figcaption>{label}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

function Hero() {
  const hero = useRef(null);
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const isMobile = window.matchMedia("(max-width: 760px)").matches;
    const images = [...hero.current.querySelectorAll("img")]
      .filter((image) => !isMobile || !image.classList.contains("hero__copy-art"));
    let active = true;
    Promise.allSettled(images.map((image) => image.decode())).then((results) => {
      if (active && results.every(({ status }) => status === "fulfilled")) setMotionReady(true);
    });
    return () => { active = false; };
  }, []);

  return (
    <header className="hero" ref={hero} data-motion-ready={motionReady ? "" : undefined}>
      <Landscape name="hero-texture" alt="" height={1082} priority />
      <h1 className="hero__logo">
        <Art name="dunan-wordmark" alt="璞永敦安" eager />
      </h1>
      <Art name="hero-copy" className="hero__copy-art" eager
        alt="以「敦」為座標，立足台北正核心，收納整座城市的仰望。以「安」為初心，以璞永之名，築見生活與品味的共鳴。" />
      <div className="hero__copy-mobile" aria-hidden="true">
        <p><strong>以「敦」為座標</strong><br />立足台北正核心，收納整座城市的仰望</p>
        <p><strong>以「安」為初心</strong><br />以璞永之名，築見生活與品味的共鳴</p>
      </div>
    </header>
  );
}

function TransitRoute() {
  return (
    <div className="transit-route" data-reveal="route" role="img"
      aria-label="從信義安和站出發，一站台北101，接軌國際時尚。二站大安森林公園，北市綠洲。三站東門永康商圈，人文薈萃。">
      <Art name="transit-rail" className="transit-route__rail" />
      <Art name="transit-stop-1" className="transit-route__stop" />
      <Art name="transit-stop-2" className="transit-route__stop" />
      <Art name="transit-stop-3" className="transit-route__stop" />
    </div>
  );
}

function District() {
  return (
    <section aria-label="敦南區位與生活">
      <div className="scene" data-scene>
        <Landscape name="dunhua-street" height={918} alt="敦化南路林蔭大道" />
      </div>
      <div className="scene verse" data-scene>
        <Landscape name="sunlight" height={768} alt="" />
        <Art name="opening-verse" className="verse__text" reveal
          alt="敦南林蔭裡，繁華安靜了。安和靜巷中，未來輝煌了。" />
      </div>
      <div className="plaque">
        <h2 className="plaque__sign" data-reveal="plaque">
          <Art name="plaque-frame" className="plaque__frame" />
          <Art name="plaque-title" className="plaque__title" alt="重塑敦南門面" />
          <Art name="plaque-subtitle" className="plaque__subtitle" alt="見證資產價值的二次躍升" />
        </h2>
        <Art name="city-transition" className="plaque__tagline" alt="即將發生的城市蛻變" reveal />
      </div>
      <div className="scene scene--panorama" data-scene>
        <Landscape name="taipei-panorama" height={1080}
          alt="台北空中全景及璞永敦安與周邊地標位置示意" />
      </div>
      <div className="olive-band olive-band--quote">
        <Art name="dunhua-intro" reveal
          alt="如果敦化南路是一則傳說，二段，便是這座城市最深沉的底蘊。" />
      </div>
      <Landscape name="xinyi-anhe" height={1310} alt="捷運信義安和站月台" />
      <div className="transit">
        <h2 data-reveal="rise">這塊大安區門牌最迷人之處<br />在於它的「剛剛好」</h2>
        <div className="transit__details">
          <p data-reveal="rise">坐擁市心雙捷運線<br />擁有貫穿北市時尚與人文的信義線</p>
          <TransitRoute />
        </div>
      </div>
      <div className="scene aerial" data-scene>
        <Landscape name="dunhua-aerial" height={2053} alt="從高處俯瞰敦化南路二段的林蔭與街廓" />
        <Art name="dunhua-quote" className="aerial__quote" reveal
          alt="如果敦化南路是一則傳說，二段，便是這座城市最深沉的底蘊。" />
      </div>
      <div className="olive-band olive-band--story">
        <h3 data-reveal="rise">相較於一段的繁華時尚</h3>
        <p data-reveal="rise">敦化南路二段，展現的是一種更冷靜、更深厚的城市影響力。</p>
      </div>
      <div className="neighborhood">
        <div className="neighborhood__row">
          <Art name="metro-tower" className="neighborhood__photo" alt="遠企大樓" />
          <p data-reveal="rise">遠企地標矗立於此，匯聚國際商務、金融巨擘與頂級企業總部。</p>
        </div>
        <div className="neighborhood__row neighborhood__row--reverse">
          <Art name="university" className="neighborhood__photo" alt="國立臺灣大學校園" />
          <p data-reveal="rise">林蔭街廓之間，則隱隱藏著台北最講究尺度與隱私的世家名邸。</p>
        </div>
      </div>
    </section>
  );
}

function Architecture() {
  return (
    <section aria-label="建築觀與設計團隊">
      <div className="developer">
        <h2 className="developer__art">
          <Art name="developer-art"
            alt="璞永建設 璞園團隊，PYCG Group。建築觀。不求做到最大，但要能做到最好。" />
        </h2>
        <div className="developer__story">
          <Art name="developer-street" alt="高樓與林蔭相映的敦南街景" />
          <p data-reveal="rise">
            用心對待每一塊珍貴的土地，尊重每塊土地的靈魂，<br className="desktop-break" />
            堅持每一棟住宅都是無法複製的限量精品；<br className="desktop-break" />
            以「蓋好宅而非豪宅」的生活思維，細看每一寸土地的城市紋理，<br className="desktop-break" />
            探究環境與人文內涵的絕對平衡，打造出讓每個人都能適得其所的幸福美好。
          </p>
        </div>
      </div>
      <Gallery works={collection} builtInLabels />
      {team.map(({ portrait, name, studio, motto, bio, credits, work, reverse }, index) => (
        <article className="profile" id={index === 0 ? "team" : undefined} key={portrait}>
          <div className={`profile__intro${reverse ? " profile__intro--reverse" : ""}`}>
            <div className={`profile__visual profile__visual--${portrait}`} data-reveal="rise">
              <Art name={portrait} className="profile__portrait" alt={name} />
            </div>
            <div className="profile__text">
              <header className="profile__heading" data-reveal="rise">
                <h3>{name}<span className="profile__separator" aria-hidden="true">｜</span><span className="profile__studio">{studio}</span></h3>
                <p className="profile__motto">{motto[0]}<br className="profile__motto-break" />{motto[1]}</p>
              </header>
              <div className="profile__details" data-reveal="rise">
                <p>{bio}</p>
                <p>代表作品<br />{credits}</p>
              </div>
            </div>
          </div>
          <Gallery works={work} />
        </article>
      ))}
    </section>
  );
}

function MapSection() {
  const dialog = useRef(null);
  const description = "璞永敦安區位圖，建案位在安和路二段171巷與181巷之間，鄰近捷運信義安和站及六張犁站。";
  return (
    <section className="map" aria-label="璞永敦安區位圖">
      <button className="map__trigger" type="button" onClick={() => dialog.current.showModal()} aria-label="放大璞永敦安區位圖">
        <Art name="area-map" alt={description} />
      </button>
      <dialog className="map-dialog" ref={dialog} aria-label="璞永敦安區位圖">
        <form method="dialog" className="dialog-actions">
          <button type="submit">關閉地圖</button>
        </form>
        <div className="map-dialog__image">
          <Art name="area-map" alt={description} />
        </div>
      </dialog>
    </section>
  );
}

function Reservation() {
  const terms = useRef(null);
  const requestId = useRef(null);
  const inFlight = useRef(false);
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);

  function resetNotice() {
    if (inFlight.current) return;
    requestId.current = null;
    setNotice("");
  }

  async function submitReservation(event) {
    event.preventDefault();
    if (inFlight.current) return;
    if (!reservationEndpoint) {
      setNotice("預約收件尚未啟用，您填寫的資料未送出。");
      return;
    }

    const form = event.currentTarget;
    const fields = new FormData(form);
    inFlight.current = true;
    setSending(true);
    setNotice("正在送出預約…");

    try {
      requestId.current ??= crypto.randomUUID();
      const result = await sendReservation(fields, requestId.current);
      if (result.ok) {
        form.reset();
        requestId.current = null;
        setNotice("預約已送出，建案聯絡窗口將與您聯繫。");
      } else if (result.code === "invalid") {
        setNotice("請確認姓名、手機號碼及同意欄位後再次送出。");
      } else if (result.code === "busy") {
        setNotice("預約收件暫時忙碌，請稍後再次送出。您填寫的資料仍保留在表單。");
      } else if (result.code === "unknown") {
        setNotice("目前無法確認預約是否送達。您填寫的資料仍保留，請先聯絡建案窗口確認。");
      } else {
        setNotice("預約暫時無法送出。您填寫的資料仍保留在表單，請稍後重試。");
      }
    } catch {
      setNotice("目前無法確認預約是否送達。您填寫的資料仍保留在表單，請稍後重試。");
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  return (
    <section id="reservation" className="reservation" aria-labelledby="reservation-heading" tabIndex={-1}>
      <div className="reservation__inner">
        <header className="reservation__heading" data-reveal="rise">
          <p className="reservation__eyebrow" lang="en">Contact information</p>
          <p className="reservation__display" lang="en">Reservation</p>
          <h2 id="reservation-heading">預約賞屋</h2>
          <Art name="dunan-wordmark" className="reservation__logo" />
        </header>
        <form className="reservation__form" onSubmit={submitReservation}
          onInput={resetNotice} method="post">
          <div hidden aria-hidden="true">
            <input name="company_website" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="form-row">
            <label htmlFor="visitor-name">姓名</label>
            <input id="visitor-name" name="name" autoComplete="name"
              placeholder="請輸入您的全名" maxLength={80} pattern={String.raw`.*\S.*`} readOnly={sending} required />
          </div>
          <div className="form-row">
            <label htmlFor="visitor-phone">手機號碼</label>
            <input id="visitor-phone" name="phone" type="tel" autoComplete="tel"
              placeholder="請輸入您的手機號碼" maxLength={20}
              pattern={String.raw`(?:09|\+886[ ]?9)[0-9]{2}[ \-]?[0-9]{3}[ \-]?[0-9]{3}`}
              title="請輸入台灣手機號碼，例如 0912 345 678" readOnly={sending} required />
          </div>
          <div className="form-row">
            <label htmlFor="visitor-message">留言</label>
            <textarea id="visitor-message" name="message" rows="1"
              placeholder="想了解的房型、坪數或預約時段" maxLength={1000} readOnly={sending} />
          </div>
          <div className="consent">
            <input id="consent" type="checkbox" name="consent" disabled={sending} required
              aria-label="本人知悉並同意個資告知事項聲明內容" />
            <div>
              <label htmlFor="consent">本人知悉並同意「</label>
              <button className="consent__terms" type="button" onClick={() => terms.current.showModal()}>
                個資告知事項聲明
              </button>
              <label htmlFor="consent">」內容</label>
            </div>
          </div>
          <div className="reservation__action" data-reveal="booking">
            <p className="reservation__eyebrow" lang="en">Private viewing · By appointment</p>
            <button type="submit" className="reservation__submit" disabled={sending}>
              <Art name="reserve-button" alt="送出預約" />
            </button>
            <p className="reservation__notice" role="status">{notice}</p>
          </div>
        </form>
        <footer className="reservation__footer">
          <p>預約電話：<a href={reservationDial}>{reservationPhone}</a></p>
          <p>接待會館：<a href={receptionMap}>{receptionAddress}</a></p>
          <p>投資興建：璞永建設 璞園團隊 璞慶建設</p>
          <p>建築銷售：璞信廣告</p>
          <p>建照號碼：115建字第0132號</p>
          <p>不動產經紀人：蘇容萱（115）桃市經字第002158號</p>
        </footer>
      </div>
      <dialog className="terms-dialog" ref={terms} aria-labelledby="terms-heading">
        <h2 id="terms-heading">個資告知事項聲明</h2>
        <p>{reservationEndpoint
          ? "您填寫的姓名、手機號碼與留言會以電子郵件傳給建案聯絡窗口，用於安排賞屋及回覆預約詢問。"
          : "正式聲明尚待建案方提供。此網站目前為預覽版，表單資料僅供在此頁面測試。"}</p>
        <form method="dialog" className="dialog-actions">
          <button type="submit">關閉</button>
        </form>
      </dialog>
    </section>
  );
}

const contactItems = [
  { icon: "mail", label: "預約賞屋", href: "#reservation" },
  { icon: "map", label: "地圖導航", href: receptionMap },
  { icon: "phone", label: "撥打電話", href: reservationDial },
  { icon: "facebook", label: "Facebook", href: "https://www.facebook.com/profile.php?id=61594538556893" },
];

const contactIconPaths = {
  mail: "M3.5 5h17c1.1 0 2 .9 2 2v.6L12 14 1.5 7.6V7c0-1.1.9-2 2-2Zm-2 4.8 10 6.1a1 1 0 0 0 1 0l10-6.1V17c0 1.1-.9 2-2 2h-17a2 2 0 0 1-2-2V9.8Z",
  map: "M12 1.8a7.6 7.6 0 0 0-7.6 7.6c0 4.4 4.4 9.8 6.8 12.4a1.1 1.1 0 0 0 1.6 0c2.4-2.6 6.8-8 6.8-12.4A7.6 7.6 0 0 0 12 1.8Zm0 10.4a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8Z",
  phone: "M5.2 2.4c.5-.4 1.2-.3 1.6.2l3.1 4a1.3 1.3 0 0 1-.1 1.7l-1.6 1.6a15 15 0 0 0 5.9 5.9l1.6-1.6a1.3 1.3 0 0 1 1.7-.1l4 3.1c.5.4.6 1.1.2 1.6l-1.4 1.8c-1 1.3-2.5 1.5-4 1.1A20.1 20.1 0 0 1 2.3 7.8c-.4-1.5-.2-3 1.1-4l1.8-1.4Z",
  facebook: "M14.1 22v-9h3l.5-3.5h-3.5V7.3c0-1 .3-1.7 1.8-1.7h1.9V2.4c-.3-.1-1.5-.2-2.8-.2-2.8 0-4.7 1.7-4.7 4.8v2.5H7.2V13h3.1v9h3.8Z",
};

function scrollToReservation(event) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const reservation = document.getElementById("reservation");
  if (!reservation) return;

  event.preventDefault();
  if (window.location.hash !== "#reservation") window.history.pushState(null, "", "#reservation");
  reservation.focus({ preventScroll: true });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  reservation.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
}

function ContactBar() {
  return (
    <nav className="contact-bar" aria-label="聯絡資訊">
      {contactItems.map(({ icon, label, href }) => (
        <a key={icon} className="contact-bar__item" href={href} aria-label={label}
          onClick={href === "#reservation" ? scrollToReservation : undefined}>
          <svg className="contact-bar__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path fillRule="evenodd" d={contactIconPaths[icon]} />
          </svg>
          <span className="contact-bar__label">{label}</span>
        </a>
      ))}
    </nav>
  );
}

export function App() {
  const main = useRef(null);
  const progress = useRef(null);
  usePageMotion(main, progress);

  useLayoutEffect(() => {
    if (window.location.hash === "#team") {
      main.current.querySelector("#team")?.scrollIntoView();
    }
  }, []);

  return (
    <>
      <a className="skip-link" href="#reservation">跳至預約賞屋</a>
      <div className="reading-progress" ref={progress} aria-hidden="true" />
      <main ref={main}>
        <Hero />
        <District />
        <Architecture />
        <MapSection />
        <Reservation />
      </main>
      <ContactBar />
    </>
  );
}
