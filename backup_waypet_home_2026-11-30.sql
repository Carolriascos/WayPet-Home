--
-- PostgreSQL database dump
--

\restrict ykYc7OSMBAhb0klEBvuUlLEhg6IjMdiOnvdwwp5jgtfKf29Vr0SvFL1jyMerz4r

-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: clues; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.clues (
    id integer NOT NULL,
    description text NOT NULL,
    location character varying(200) NOT NULL,
    sighted_at timestamp with time zone NOT NULL,
    latitude double precision,
    longitude double precision,
    photo_url character varying(500),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    report_id integer NOT NULL,
    user_id integer NOT NULL
);


ALTER TABLE public.clues OWNER TO postgres;

--
-- Name: clues_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.clues_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.clues_id_seq OWNER TO postgres;

--
-- Name: clues_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.clues_id_seq OWNED BY public.clues.id;


--
-- Name: matches; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.matches (
    id integer NOT NULL,
    similarity_percentage integer NOT NULL,
    matching_features text NOT NULL,
    status character varying(20) DEFAULT 'pendiente'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    lost_report_id integer NOT NULL,
    found_report_id integer NOT NULL
);


ALTER TABLE public.matches OWNER TO postgres;

--
-- Name: matches_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.matches_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.matches_id_seq OWNER TO postgres;

--
-- Name: matches_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.matches_id_seq OWNED BY public.matches.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    message text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    user_id integer NOT NULL,
    match_id integer NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: pets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pets (
    id integer NOT NULL,
    name character varying(100),
    breed character varying(100) NOT NULL,
    color character varying(50) NOT NULL,
    size character varying(20) NOT NULL,
    sex character varying(20) NOT NULL,
    characteristics text,
    photo_url character varying(300)
);


ALTER TABLE public.pets OWNER TO postgres;

--
-- Name: pets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pets_id_seq OWNER TO postgres;

--
-- Name: pets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pets_id_seq OWNED BY public.pets.id;


--
-- Name: reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reports (
    id integer NOT NULL,
    type character varying(20) NOT NULL,
    event_date date NOT NULL,
    location character varying(200) NOT NULL,
    description text NOT NULL,
    status character varying(20) DEFAULT 'activo'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    user_id integer NOT NULL,
    pet_id integer NOT NULL
);


ALTER TABLE public.reports OWNER TO postgres;

--
-- Name: reports_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reports_id_seq OWNER TO postgres;

--
-- Name: reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reports_id_seq OWNED BY public.reports.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(200) NOT NULL,
    password_hash character varying(200) NOT NULL,
    phone character varying(20) NOT NULL,
    role character varying(20) DEFAULT 'usuario'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    description character varying(300)
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: clues id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clues ALTER COLUMN id SET DEFAULT nextval('public.clues_id_seq'::regclass);


--
-- Name: matches id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.matches ALTER COLUMN id SET DEFAULT nextval('public.matches_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: pets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pets ALTER COLUMN id SET DEFAULT nextval('public.pets_id_seq'::regclass);


--
-- Name: reports id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports ALTER COLUMN id SET DEFAULT nextval('public.reports_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: clues; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.clues (id, description, location, sighted_at, latitude, longitude, photo_url, created_at, report_id, user_id) FROM stdin;
1	Hoalasokasalsk como estas	Parque de prueba WayPet	2026-11-30 15:45:00+00	\N	\N	\N	2026-11-30 15:45:17.934247	14	39
\.


--
-- Data for Name: matches; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.matches (id, similarity_percentage, matching_features, status, created_at, lost_report_id, found_report_id) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, message, is_read, created_at, user_id, match_id) FROM stdin;
\.


--
-- Data for Name: pets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pets (id, name, breed, color, size, sex, characteristics, photo_url) FROM stdin;
14	aa	Siam	Negro	pequeño	macho	Especie: Gato; asas	\N
\.


--
-- Data for Name: reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reports (id, type, event_date, location, description, status, created_at, user_id, pet_id) FROM stdin;
14	perdida	2026-11-30	CalI	cas	activo	2026-11-30 15:43:52.409934	39	14
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, name, email, password_hash, phone, role, created_at, description) FROM stdin;
1	Caro	caro@test.com	$argon2id$v=19$m=65536,p=4,t=3$Ml9EpHfUCzbsEVLnRIglDQ$h1+feDMADoql2Kk+nk7+SEcH5H2cQ7Elgxld7zCXa/k	3001234567	usuario	2026-10-25 18:23:15.823236	\N
2	cc	caroo@gmail.com	$argon2id$v=19$m=65536,p=4,t=3$S2YTi19wcWz4eMSpWWNuhw$J952SIgEfPGUCV5Gow2aCNQ0Jk6PwNb853rn5UwLsRs	3157021457	usuario	2026-11-25 23:12:40.524531	\N
39	Camila	cami@gmail.com	$argon2id$v=19$m=65536,p=4,t=3$iqDv/urBIGMPZyb8TdmbgQ$WibZWt8IwxWs+raAZ4DTMP4MZu0cRj19TQZNNEBNCDQ	3157021400	usuario	2026-11-30 15:42:53.022463	\N
40	otro	otracuenta@gmail.com	$argon2id$v=19$m=65536,p=4,t=3$Z15esJ7Wb7SXDCsj60UOqA$6uSGsyx+tmEVEUVq3JvOh3k1AqY3g7Os/QRc+86GkUo	3157023257	usuario	2026-11-30 15:58:22.088832	\N
3	iii	i@gmail.com	$argon2id$v=19$m=65536,p=4,t=3$b/5iosUY5AT0B/PJIsBlhA$8REJQz33xOlhMrJIACi173E1+WQnhsFo+RRH/ornil4	3157021451	administrador	2026-11-28 13:56:03.842455	holaaa
\.


--
-- Name: clues_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.clues_id_seq', 2, true);


--
-- Name: matches_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.matches_id_seq', 4, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 6, true);


--
-- Name: pets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pets_id_seq', 14, true);


--
-- Name: reports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reports_id_seq', 14, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 40, true);


--
-- Name: clues PK_1e710973f491f1bf6ac448a600e; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clues
    ADD CONSTRAINT "PK_1e710973f491f1bf6ac448a600e" PRIMARY KEY (id);


--
-- Name: notifications PK_6a72c3c0f683f6462415e653c3a; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY (id);


--
-- Name: matches PK_8a22c7b2e0828988d51256117f4; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.matches
    ADD CONSTRAINT "PK_8a22c7b2e0828988d51256117f4" PRIMARY KEY (id);


--
-- Name: users PK_a3ffb1c0c8416b9fc6f907b7433; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id);


--
-- Name: pets PK_d01e9e7b4ada753c826720bee8b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pets
    ADD CONSTRAINT "PK_d01e9e7b4ada753c826720bee8b" PRIMARY KEY (id);


--
-- Name: reports PK_d9013193989303580053c0b5ef6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT "PK_d9013193989303580053c0b5ef6" PRIMARY KEY (id);


--
-- Name: reports REL_131dc801718694745eed0e1569; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT "REL_131dc801718694745eed0e1569" UNIQUE (pet_id);


--
-- Name: matches UQ_168c4c4a3fd085345c888bd74b9; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.matches
    ADD CONSTRAINT "UQ_168c4c4a3fd085345c888bd74b9" UNIQUE (lost_report_id, found_report_id);


--
-- Name: users UQ_97672ac88f789774dd47f7c8be3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE (email);


--
-- Name: reports FK_131dc801718694745eed0e15697; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT "FK_131dc801718694745eed0e15697" FOREIGN KEY (pet_id) REFERENCES public.pets(id);


--
-- Name: matches FK_38ea6785e915975935cc769e153; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.matches
    ADD CONSTRAINT "FK_38ea6785e915975935cc769e153" FOREIGN KEY (lost_report_id) REFERENCES public.reports(id);


--
-- Name: clues FK_76b260d52fa4f0ee855c3c052b0; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clues
    ADD CONSTRAINT "FK_76b260d52fa4f0ee855c3c052b0" FOREIGN KEY (report_id) REFERENCES public.reports(id) ON DELETE CASCADE;


--
-- Name: notifications FK_9a8a82462cab47c73d25f49261f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "FK_9a8a82462cab47c73d25f49261f" FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: clues FK_a314614f675967d24aee9b14dd5; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clues
    ADD CONSTRAINT "FK_a314614f675967d24aee9b14dd5" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: reports FK_ca7a21eb95ca4625bd5eaef7e0c; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT "FK_ca7a21eb95ca4625bd5eaef7e0c" FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: matches FK_d773a180958f4066fa4b564f864; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.matches
    ADD CONSTRAINT "FK_d773a180958f4066fa4b564f864" FOREIGN KEY (found_report_id) REFERENCES public.reports(id);


--
-- Name: notifications FK_e74bbfb772dce73fb1de5e27a7e; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "FK_e74bbfb772dce73fb1de5e27a7e" FOREIGN KEY (match_id) REFERENCES public.matches(id);


--
-- PostgreSQL database dump complete
--

\unrestrict ykYc7OSMBAhb0klEBvuUlLEhg6IjMdiOnvdwwp5jgtfKf29Vr0SvFL1jyMerz4r

