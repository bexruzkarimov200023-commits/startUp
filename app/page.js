'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { useI18n } from './providers';
import { translations, REGIONS, CATEGORIES, LANGS } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Sun, Moon, Globe, Search, Plus, Send, Bot, Sprout, Tractor, Beef, Apple, Wheat, FlaskConical, Milk, Leaf, Phone, MapPin, Eye, Sparkles, MessageCircle, X, Loader2, ChevronRight, TrendingUp, ShieldCheck, Users, Filter } from 'lucide-react';

const CAT_ICONS = { grain: Wheat, vegetables: Sprout, fruits: Apple, livestock: Beef, machinery: Tractor, seeds: Leaf, dairy: Milk, fertilizer: FlaskConical };
const CAT_IMG = {
  grain: 'https://images.pexels.com/photos/9298428/pexels-photo-9298428.jpeg?auto=compress&cs=tinysrgb&w=600',
  vegetables: 'https://images.pexels.com/photos/7890188/pexels-photo-7890188.jpeg?auto=compress&cs=tinysrgb&w=600',
  fruits: 'https://images.pexels.com/photos/17228685/pexels-photo-17228685.jpeg?auto=compress&cs=tinysrgb&w=600',
  livestock: 'https://images.pexels.com/photos/13011241/pexels-photo-13011241.jpeg?cs=tinysrgb&w=600',
  machinery: 'https://images.pexels.com/photos/8586455/pexels-photo-8586455.jpeg?auto=compress&cs=tinysrgb&w=600',
  seeds: 'https://images.pexels.com/photos/18778296/pexels-photo-18778296.jpeg?auto=compress&cs=tinysrgb&w=600',
  dairy: 'https://images.pexels.com/photos/8707822/pexels-photo-8707822.jpeg?cs=tinysrgb&w=600',
  fertilizer: 'https://images.pexels.com/photos/18778296/pexels-photo-18778296.jpeg?auto=compress&cs=tinysrgb&w=600'
};
const HERO_IMG = 'https://images.pexels.com/photos/17228685/pexels-photo-17228685.jpeg?auto=compress&cs=tinysrgb&w=1920';

function formatPrice(n) {
  if (!n) return '0';
  return new Intl.NumberFormat('uz-UZ').format(n);
}
function timeAgo(d, lang = 'uz') {
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  const map = {
    uz: { m: 'daqiqa', h: 'soat', d: 'kun', now: 'hozir' },
    ru: { m: 'мин', h: 'ч', d: 'д', now: 'сейчас' },
    en: { m: 'm', h: 'h', d: 'd', now: 'now' }
  };
  const u = map[lang] || map.uz;
  if (diff < 60) return u.now;
  if (diff < 3600) return `${Math.floor(diff/60)} ${u.m}`;
  if (diff < 86400) return `${Math.floor(diff/3600)} ${u.h}`;
  return `${Math.floor(diff/86400)} ${u.d}`;
}

// ============= HEADER =============
function Header({ onOpenAI, onOpenSell }) {
  const { lang, setLang, t } = useI18n();
  const { theme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const langLabel = { uz: 'O‘Z', ru: 'RU', en: 'EN' };

  return (
    <header className={`sticky top-0 z-50 transition-all ${scrolled ? 'glass border-b border-border shadow-sm' : 'bg-transparent'}`}>
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <a href="#top" className="flex items-center gap-2 font-extrabold text-xl">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground shadow-md">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{t.appName}</span>
        </a>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <a href="#market" className="hover:text-primary transition-colors">{t.nav.market}</a>
          <a href="#categories" className="hover:text-primary transition-colors">{t.categories.title}</a>
          <a href="#ai" className="hover:text-primary transition-colors">{t.nav.ai}</a>
          <a href="#about" className="hover:text-primary transition-colors">{t.nav.about}</a>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="theme">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5 font-semibold">
                <Globe className="w-4 h-4" />{langLabel[lang]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {LANGS.map(l => (
                <DropdownMenuItem key={l} onClick={() => setLang(l)} className={lang === l ? 'font-bold text-primary' : ''}>
                  {l === 'uz' ? '🇺🇿 O‘zbekcha' : l === 'ru' ? '🇷🇺 Русский' : '🇬🇧 English'}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={onOpenSell} size="sm" className="hidden sm:inline-flex gap-1 bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4" />{t.nav.sell}
          </Button>
        </div>
      </div>
    </header>
  );
}

// ============= HERO =============
function Hero({ onOpenAI, onOpenSell }) {
  const { t } = useI18n();
  const [stats, setStats] = useState({ listings: 0, farmers: 0, regions: 0, deals: 0 });
  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(setStats).catch(() => {});
  }, []);
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="absolute inset-0">
        <img src={HERO_IMG} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 gradient-hero" />
      </div>
      <div className="relative container mx-auto px-4 py-24 md:py-32 text-primary-foreground">
        <div className="max-w-3xl animate-fade-in-up">
          <Badge variant="secondary" className="mb-5 px-3 py-1 text-sm font-semibold gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />{t.tagline}
          </Badge>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight text-balance mb-5">
            {t.heroTitle}
            <span className="block text-secondary mt-2">{t.appName}</span>
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/90 mb-8 max-w-2xl">{t.heroSubtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={onOpenSell} size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold shadow-lg gap-2 h-12 px-7">
              <Plus className="w-5 h-5" />{t.getStarted}
            </Button>
            <Button onClick={onOpenAI} size="lg" variant="outline" className="bg-transparent text-primary-foreground border-primary-foreground/40 hover:bg-primary-foreground/10 gap-2 h-12 px-7 backdrop-blur-sm">
              <Bot className="w-5 h-5" />{t.askAI}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 max-w-3xl">
          {[
            { k: 'listings', v: stats.listings, Icon: TrendingUp },
            { k: 'farmers', v: stats.farmers, Icon: Users },
            { k: 'regions', v: stats.regions, Icon: MapPin },
            { k: 'deals', v: stats.deals, Icon: ShieldCheck }
          ].map(({ k, v, Icon }) => (
            <div key={k} className="backdrop-blur-md bg-background/15 border border-primary-foreground/15 rounded-xl p-4">
              <Icon className="w-5 h-5 text-secondary mb-2" />
              <div className="text-2xl md:text-3xl font-extrabold">{v}</div>
              <div className="text-xs md:text-sm text-primary-foreground/80">{t.stats[k]}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============= CATEGORIES =============
function Categories({ onPick }) {
  const { t } = useI18n();
  return (
    <section id="categories" className="py-16 md:py-20 grain-pattern">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3">{t.categories.title}</h2>
          <p className="text-muted-foreground">{t.market.subtitle}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map(({ id, icon }) => {
            const Icon = CAT_ICONS[id] || Sprout;
            return (
              <button key={id} onClick={() => onPick(id)} className="group relative overflow-hidden rounded-2xl bg-card border border-border hover:border-primary hover:shadow-xl transition-all aspect-square">
                <img src={CAT_IMG[id]} alt={t.categories[id]} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 group-hover:scale-110 transition-all duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-transparent" />
                <div className="relative h-full flex flex-col items-center justify-end p-4 text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary/90 backdrop-blur text-primary-foreground flex items-center justify-center mb-2 shadow-lg group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="font-bold text-sm md:text-base">{t.categories[id]}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ============= MARKETPLACE =============
function Marketplace({ filterCat, setFilterCat }) {
  const { t, lang } = useI18n();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('all');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [selected, setSelected] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterCat !== 'all') params.set('category', filterCat);
      if (region !== 'all') params.set('region', region);
      if (type !== 'all') params.set('type', type);
      if (search) params.set('search', search);
      params.set('sort', sort);
      const r = await fetch('/api/listings?' + params.toString());
      const d = await r.json();
      setItems(d.items || []);
    } catch (e) {
      console.error(e);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); /* eslint-disable-next-line */ }, [filterCat, region, type, sort]);
  useEffect(() => {
    const tm = setTimeout(fetchItems, 350);
    return () => clearTimeout(tm);
    /* eslint-disable-next-line */
  }, [search]);

  return (
    <section id="market" className="py-16 md:py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-2">{t.market.title}</h2>
            <p className="text-muted-foreground">{items.length} {t.stats.listings.toLowerCase()}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-card border border-border rounded-2xl p-4 mb-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.market.search} className="pl-9" />
            </div>
            <div className="md:col-span-3">
              <Select value={filterCat} onValueChange={setFilterCat}>
                <SelectTrigger><SelectValue placeholder={t.market.filterCategory} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.market.all}</SelectItem>
                  {CATEGORIES.map(c => <SelectItem key={c.id} value={c.id}>{c.icon} {t.categories[c.id]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-3">
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger><SelectValue placeholder={t.market.filterRegion} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.market.all}</SelectItem>
                  {REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">{t.market.sortNewest}</SelectItem>
                  <SelectItem value="price_asc">{t.market.sortPriceAsc}</SelectItem>
                  <SelectItem value="price_desc">{t.market.sortPriceDesc}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-3">
            <Tabs value={type} onValueChange={setType}>
              <TabsList>
                <TabsTrigger value="all">{t.market.all}</TabsTrigger>
                <TabsTrigger value="sell">{t.market.sell}</TabsTrigger>
                <TabsTrigger value="buy">{t.market.buy}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse bg-card border border-border rounded-2xl overflow-hidden">
                <div className="aspect-[4/3] bg-muted" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-6 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">{t.market.noResults}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {items.map(it => (
              <Card key={it.id} className="group overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer" onClick={() => setSelected(it)}>
                <div className="aspect-[4/3] relative overflow-hidden bg-muted">
                  {it.imageUrl && <img src={it.imageUrl} alt={it.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                  <Badge className={`absolute top-3 left-3 font-bold ${it.type === 'sell' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                    {it.type === 'sell' ? t.market.sell : t.market.buy}
                  </Badge>
                  <Badge variant="secondary" className="absolute top-3 right-3 bg-background/80 backdrop-blur gap-1"><Eye className="w-3 h-3" />{it.views || 0}</Badge>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-bold line-clamp-2 mb-2 min-h-[3rem]">{it.title}</h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-xl font-extrabold text-primary">{formatPrice(it.price)}</span>
                    <span className="text-xs text-muted-foreground">{t.market.perUnit}{t.units[it.unit] || it.unit}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{it.region}</span>
                    <span>{timeAgo(it.createdAt, lang)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0">
          {selected && (
            <div className="grid md:grid-cols-2 gap-0">
              <div className="aspect-square md:aspect-auto bg-muted relative">
                <img src={selected.imageUrl} alt={selected.title} className="w-full h-full object-cover" />
                <Badge className={`absolute top-4 left-4 font-bold ${selected.type === 'sell' ? 'bg-primary' : 'bg-secondary'}`}>
                  {selected.type === 'sell' ? t.market.sell : t.market.buy}
                </Badge>
              </div>
              <div className="p-6 space-y-4">
                <DialogHeader className="space-y-2 text-left">
                  <DialogTitle className="text-2xl">{selected.title}</DialogTitle>
                  <DialogDescription className="flex items-center gap-3 text-sm">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{selected.region}{selected.city ? ', ' + selected.city : ''}</span>
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{selected.views || 0}</span>
                  </DialogDescription>
                </DialogHeader>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-primary">{formatPrice(selected.price)}</span>
                  <span className="text-sm text-muted-foreground">{t.market.perUnit}{t.units[selected.unit] || selected.unit}</span>
                </div>
                {selected.quantity && (
                  <div className="text-sm"><strong>{t.market.quantity}:</strong> {selected.quantity} {t.units[selected.unit] || selected.unit}</div>
                )}
                <p className="text-sm text-muted-foreground whitespace-pre-line">{selected.description}</p>
                <div className="border-t border-border pt-4 space-y-2">
                  <div className="text-sm"><strong>{t.market.postedBy}:</strong> {selected.contactName}</div>
                  <a href={`tel:${selected.contactPhone}`}>
                    <Button size="lg" className="w-full gap-2 bg-primary hover:bg-primary/90">
                      <Phone className="w-4 h-4" />{t.market.call}: {selected.contactPhone}
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

// ============= AI ASSISTANT =============
function AIChat({ open, onOpenChange }) {
  const { t, lang } = useI18n();
  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (open && !sessionId) {
      const sid = (typeof window !== 'undefined' && localStorage.getItem('fermer_session')) || crypto.randomUUID();
      localStorage.setItem('fermer_session', sid);
      setSessionId(sid);
      fetch(`/api/ai/messages/${sid}`).then(r => r.json()).then(d => setMessages(d.messages || []));
    }
  }, [open, sessionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const newChat = async () => {
    if (sessionId) await fetch(`/api/ai/session/${sessionId}`, { method: 'DELETE' });
    const sid = crypto.randomUUID();
    localStorage.setItem('fermer_session', sid);
    setSessionId(sid);
    setMessages([]);
  };

  const send = async (text) => {
    const msg = text ?? input;
    if (!msg.trim() || loading) return;
    setInput('');
    const userM = { role: 'user', content: msg, createdAt: new Date().toISOString() };
    setMessages(m => [...m, userM]);
    setLoading(true);
    try {
      const r = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: msg, lang })
      });
      const d = await r.json();
      if (d.reply) {
        setMessages(m => [...m, { role: 'assistant', content: d.reply, createdAt: new Date().toISOString() }]);
      } else {
        toast.error(d.error || t.form.error);
      }
    } catch (e) {
      toast.error(t.form.error);
    } finally { setLoading(false); }
  };

  const examples = [t.ai.ex1, t.ai.ex2, t.ai.ex3, t.ai.ex4];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl p-0 flex flex-col h-full">
        <SheetHeader className="p-4 border-b border-border bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow">
              <Bot className="w-5 h-5" />
            </div>
            <div className="flex-1 text-left">
              <SheetTitle className="flex items-center gap-2">{t.ai.title}<Badge variant="secondary" className="text-xs">Gemini 2.5 Pro</Badge></SheetTitle>
              <SheetDescription className="text-xs">{t.ai.subtitle}</SheetDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={newChat}>{t.ai.newChat}</Button>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 px-4 py-4 scrollbar-thin">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">{t.ai.welcome}</p>
              <div className="text-sm font-semibold mb-3">{t.ai.examples}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg mx-auto">
                {examples.map(ex => (
                  <button key={ex} onClick={() => send(ex)} className="text-left text-sm bg-muted hover:bg-muted/70 border border-border rounded-xl p-3 transition-colors">
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}>
                  {m.role === 'user' ? <Users className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap break-words text-sm leading-relaxed">
                    {m.content}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center"><Bot className="w-4 h-4" /></div>
                <div className="bg-muted rounded-2xl px-4 py-3 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">{t.ai.thinking}</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border bg-card">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder={t.ai.placeholder}
              disabled={loading}
              className="flex-1"
            />
            <Button onClick={() => send()} disabled={loading || !input.trim()} className="gap-1 bg-primary hover:bg-primary/90">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ============= SELL DIALOG =============
function SellDialog({ open, onOpenChange, onCreated }) {
  const { t } = useI18n();
  const [form, setForm] = useState({
    title: '', description: '', price: '', quantity: '1', unit: 'kg',
    category: 'grain', region: REGIONS[0], city: '', contactName: '', contactPhone: '',
    type: 'sell', imageUrl: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.title || !form.price || !form.contactName || !form.contactPhone) {
      toast.error(t.form.error + ': ' + 'required fields'); return;
    }
    setSubmitting(true);
    try {
      const r = await fetch('/api/listings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: Number(form.price), quantity: Number(form.quantity) })
      });
      const d = await r.json();
      if (r.ok) {
        toast.success(t.form.success);
        onCreated?.();
        onOpenChange(false);
        setForm({ ...form, title: '', description: '', price: '', quantity: '1' });
      } else toast.error(d.error || t.form.error);
    } catch (e) { toast.error(t.form.error); }
    finally { setSubmitting(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2"><Plus className="w-5 h-5" />{t.form.title}</DialogTitle>
          <DialogDescription>{t.market.newListing}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <Tabs value={form.type} onValueChange={(v) => upd('type', v)}>
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="sell">{t.form.typeSell}</TabsTrigger>
              <TabsTrigger value="buy">{t.form.typeBuy}</TabsTrigger>
            </TabsList>
          </Tabs>
          <div>
            <label className="text-sm font-medium mb-1.5 block">{t.form.titleField} *</label>
            <Input value={form.title} onChange={(e) => upd('title', e.target.value)} placeholder={t.form.titlePlaceholder} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">{t.form.description}</label>
            <Textarea rows={3} value={form.description} onChange={(e) => upd('description', e.target.value)} placeholder={t.form.descriptionPlaceholder} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">{t.form.price} *</label>
              <Input type="number" value={form.price} onChange={(e) => upd('price', e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">{t.form.quantity}</label>
              <Input type="number" value={form.quantity} onChange={(e) => upd('quantity', e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">{t.form.unit}</label>
              <Select value={form.unit} onValueChange={(v) => upd('unit', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(t.units).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">{t.form.category}</label>
              <Select value={form.category} onValueChange={(v) => upd('category', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c.id} value={c.id}>{c.icon} {t.categories[c.id]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">{t.form.region}</label>
              <Select value={form.region} onValueChange={(v) => upd('region', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">{t.form.contactName} *</label>
              <Input value={form.contactName} onChange={(e) => upd('contactName', e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">{t.form.contactPhone} *</label>
              <Input value={form.contactPhone} onChange={(e) => upd('contactPhone', e.target.value)} placeholder="+998 90 123-45-67" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">{t.form.imageUrl}</label>
            <Input value={form.imageUrl} onChange={(e) => upd('imageUrl', e.target.value)} placeholder="https://..." />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t.form.cancel}</Button>
          <Button onClick={submit} disabled={submitting} className="bg-primary hover:bg-primary/90 gap-2">
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}{t.form.submit}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============= AI SECTION =============
function AISection({ onOpen }) {
  const { t } = useI18n();
  return (
    <section id="ai" className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-accent p-8 md:p-14 text-primary-foreground">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-secondary/20 blur-3xl" />
          <div className="absolute -left-20 -bottom-20 w-72 h-72 rounded-full bg-secondary/10 blur-3xl" />
          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <Badge variant="secondary" className="mb-4 gap-1"><Sparkles className="w-3.5 h-3.5" />Powered by Gemini 2.5 Pro</Badge>
              <h2 className="text-3xl md:text-5xl font-extrabold mb-4 leading-tight">{t.ai.title}</h2>
              <p className="text-primary-foreground/90 mb-6 text-lg">{t.ai.welcome}</p>
              <Button onClick={onOpen} size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 gap-2 font-bold shadow-lg">
                <MessageCircle className="w-5 h-5" />{t.askAI}
              </Button>
            </div>
            <div className="hidden md:block">
              <div className="bg-background/10 backdrop-blur-sm border border-primary-foreground/20 rounded-2xl p-5 space-y-3 shadow-2xl">
                {[t.ai.ex1, t.ai.ex2, t.ai.ex3].map((q, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-lg bg-secondary text-secondary-foreground flex items-center justify-center shrink-0 text-sm font-bold">Q</div>
                    <div className="text-sm bg-background/15 rounded-xl px-3 py-2 flex-1">{q}</div>
                  </div>
                ))}
                <div className="flex gap-3 items-start animate-pulse">
                  <div className="w-8 h-8 rounded-lg bg-primary-foreground/30 flex items-center justify-center shrink-0"><Bot className="w-4 h-4" /></div>
                  <div className="text-sm bg-background/20 rounded-xl px-3 py-2 flex-1 italic">{t.ai.thinking}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============= FOOTER =============
function Footer() {
  const { t } = useI18n();
  return (
    <footer id="about" className="bg-foreground text-background py-12 mt-12">
      <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Sprout className="w-5 h-5 text-primary-foreground" /></div>
            <span className="text-2xl font-extrabold">{t.appName}</span>
          </div>
          <p className="text-background/70 max-w-md">{t.footer.about}</p>
        </div>
        <div>
          <div className="font-bold mb-3">{t.footer.quickLinks}</div>
          <ul className="space-y-2 text-background/70 text-sm">
            <li><a href="#market" className="hover:text-secondary">{t.nav.market}</a></li>
            <li><a href="#ai" className="hover:text-secondary">{t.nav.ai}</a></li>
            <li><a href="#categories" className="hover:text-secondary">{t.categories.title}</a></li>
          </ul>
        </div>
        <div>
          <div className="font-bold mb-3">{t.footer.contact}</div>
          <ul className="space-y-2 text-background/70 text-sm">
            <li>+998 71 200-00-00</li>
            <li>info@fermer.uz</li>
            <li>Toshkent, O‘zbekiston</li>
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-8 pt-6 border-t border-background/15 text-center text-sm text-background/60">
        {t.footer.rights}
      </div>
    </footer>
  );
}

// ============= MAIN =============
function App() {
  const [aiOpen, setAiOpen] = useState(false);
  const [sellOpen, setSellOpen] = useState(false);
  const [filterCat, setFilterCat] = useState('all');

  const pickCat = (id) => {
    setFilterCat(id);
    setTimeout(() => document.getElementById('market')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header onOpenAI={() => setAiOpen(true)} onOpenSell={() => setSellOpen(true)} />
      <main className="flex-1">
        <Hero onOpenAI={() => setAiOpen(true)} onOpenSell={() => setSellOpen(true)} />
        <Categories onPick={pickCat} />
        <Marketplace filterCat={filterCat} setFilterCat={setFilterCat} />
        <AISection onOpen={() => setAiOpen(true)} />
      </main>
      <Footer />

      {/* Floating AI button */}
      <button onClick={() => setAiOpen(true)} className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-primary text-primary-foreground shadow-2xl hover:scale-110 active:scale-95 transition-transform animate-pulse-ring flex items-center justify-center" aria-label="AI">
        <Bot className="w-6 h-6" />
      </button>

      <AIChat open={aiOpen} onOpenChange={setAiOpen} />
      <SellDialog open={sellOpen} onOpenChange={setSellOpen} />
    </div>
  );
}

export default App;
