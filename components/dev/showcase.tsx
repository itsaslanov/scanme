"use client";

import { useState, type ReactNode } from "react";
import { Eye, Globe, Leaf, Mail, MessageSquare, Plus, Search, Trash2, X, ArrowRight, House } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Logo, LogoMark } from "@/components/ui/logo";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Toggle } from "@/components/ui/toggle";
import { ChefsPickBadge, CountBadge, DietTag, StatusBadge } from "@/components/ui/badge";
import { Chip, Dot, IngredientChip } from "@/components/ui/chip";
import { AddButton, QuantityStepper } from "@/components/ui/stepper";
import { Flames, SegmentedControl, SpiceMeter } from "@/components/ui/segmented";
import { DishRow } from "@/components/patterns/dish-row";
import { LanguageCard, LanguageCodeBadge, MoreLanguagesCard, Flag } from "@/components/patterns/language-card";
import { OrderBar } from "@/components/patterns/order-bar";
import { formatWon } from "@/lib/format";

/** Dev-only board of every foundation component, for visual checks against docs/design. */
export function Showcase() {
  const [on, setOn] = useState(true);
  const [qty, setQty] = useState(1);
  const [qty0, setQty0] = useState(0);
  const [spice, setSpice] = useState<0 | 1 | 2 | 3>(2);
  const [range, setRange] = useState("30");
  const [filter, setFilter] = useState("all");
  const [diet, setDiet] = useState<string[]>(["pork"]);

  return (
    <main className="mx-auto max-w-6xl space-y-10 p-8 pb-40">
      <header>
        <p className="text-label text-muted uppercase">Dev only</p>
        <h1 className="text-display">Design system</h1>
        <p className="text-body text-muted">
          Colors, type, spacing and components used across the Customer app, Owner panel and Super admin.
        </p>
      </header>

      <Section title="Colors">
        <div className="grid grid-cols-8 gap-3">
          {[
            ["terracotta", "bg-terracotta"],
            ["forest", "bg-forest"],
            ["ink", "bg-ink"],
            ["cream", "bg-cream"],
            ["background", "bg-background"],
            ["surface", "bg-surface"],
            ["sand", "bg-sand"],
            ["line", "bg-line"],
            ["muted", "bg-muted"],
            ["selected", "bg-selected"],
            ["success", "bg-success"],
            ["success-soft", "bg-success-soft"],
            ["warning", "bg-warning"],
            ["warning-soft", "bg-warning-soft"],
            ["danger", "bg-danger"],
            ["danger-soft", "bg-danger-soft"],
          ].map(([name, cls]) => (
            <div key={name}>
              <div className={`h-14 rounded-input border border-line ${cls}`} />
              <p className="mt-1 text-caption text-muted">{name}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography">
        <div className="space-y-2">
          <p className="text-display">Your menu, in every language</p>
          <p className="text-h1">Hanok Kitchen</p>
          <p className="text-h2">Chef’s picks</p>
          <p className="text-h3">Samgyeopsal</p>
          <p className="text-body">We&apos;ll show the menu, prices and ingredients in your language.</p>
          <p className="text-body-sm">Lists and inputs</p>
          <p className="text-caption text-muted">You can switch language anytime</p>
          <p className="text-label text-muted">SUGGESTED LANGUAGES</p>
          <p className="text-price">₩16,000</p>
          <p className="text-2xl font-bold">김치찌개 · 주문서</p>
          <p className="text-sm">메뉴 이름을 한국어로 입력하세요</p>
          <p className="text-body">中文菜单 · 日本語</p>
          <p className="text-body font-semibold">Русский · Меню ресторана</p>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" icon={Plus}>Add dish</Button>
          <Button size="lg" variant="secondary" icon={Plus}>Add dish</Button>
          <Button size="lg" variant="dark" icon={Plus}>Add dish</Button>
          <Button size="lg" variant="danger" icon={Trash2}>Delete</Button>
          <Button icon={Plus}>메뉴 추가</Button>
          <Button variant="secondary" icon={Eye}>손님 화면 미리보기</Button>
          <Button variant="dark">Medium dark</Button>
          <Button variant="danger" icon={Trash2}>Delete</Button>
          <Button size="lg" iconRight={ArrowRight}>로그인</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <IconButton icon={Search} label="Back" />
          <IconButton icon={X} label="Close" tone="surface" size={40} />
          <IconButton icon={X} label="Close" tone="sand" size={32} />
          <IconButton icon={X} label="Clear" tone="sand" size={28} />
          <LogoMark size={64} />
          <LogoMark size={36} shape="square" />
          <span className="rounded-input bg-forest p-3">
            <Logo />
          </span>
        </div>
      </Section>

      <Section title="Inputs">
        <div className="grid max-w-3xl grid-cols-2 gap-5">
          <Field label="이메일" htmlFor="e1">
            <Input id="e1" icon={Mail} placeholder="owner@restaurant.com" />
          </Field>
          <Field label="비밀번호" hint="8자 이상, 숫자를 포함해 주세요" htmlFor="p1">
            <PasswordInput id="p1" defaultValue="secret-pass" />
          </Field>
          <Field label="메뉴 언어" htmlFor="s1">
            <Select id="s1" icon={Globe} defaultValue="ko">
              <option value="ko">한국어</option>
              <option value="en">English</option>
            </Select>
          </Field>
          <Field label="Email" error="Email or password is wrong" htmlFor="e2">
            <Input id="e2" icon={Mail} defaultValue="azizbek@oaziz.kr" invalid />
          </Field>
          <Field label="설명" labelTone="muted" htmlFor="t1" className="col-span-2">
            <Textarea id="t1" defaultValue="묵은지와 돼지고기, 두부, 대파를 넣고 푹 끓인 찌개. 공깃밥 포함." />
          </Field>
          <Input icon={Search} radius="card-sm" placeholder="Search dishes or ingredients" />
          <Input icon={MessageSquare} radius="card-sm" defaultValue="Less spicy, please" />
        </div>
        <div className="mt-4 flex items-center gap-6">
          <Toggle checked={on} onCheckedChange={setOn} label="Toggle" />
          <Toggle checked={false} label="Off" />
          <Checkbox label="로그인 상태 유지" defaultChecked />
          <Checkbox label="Trust this device for 30 days" />
        </div>
      </Section>

      <Section title="Badges & tags">
        <div className="flex flex-wrap gap-2">
          <StatusBadge tone="success">Active</StatusBadge>
          <StatusBadge tone="warning">No menu yet</StatusBadge>
          <StatusBadge tone="danger">Suspended</StatusBadge>
          <StatusBadge tone="success">Open now</StatusBadge>
          <StatusBadge tone="success" dot={false}>This device</StatusBadge>
          <StatusBadge tone="cream" dot={false}>Super admin</StatusBadge>
          <CountBadge>24</CountBadge>
          <CountBadge>3 new</CountBadge>
          <CountBadge tone="sand">128</CountBadge>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <ChefsPickBadge>Chef&apos;s pick</ChefsPickBadge>
          <DietTag kind="pork">Pork</DietTag>
          <DietTag kind="spicy">Spicy</DietTag>
          <DietTag kind="vegetarian">Vegetarian</DietTag>
          <DietTag kind="chicken">Chicken</DietTag>
          <DietTag kind="sold-out">Sold out</DietTag>
          <DietTag kind="pork" size="sm">돼지고기</DietTag>
          <DietTag kind="spicy" size="sm">매운맛</DietTag>
          <DietTag kind="sold-out" size="sm">품절</DietTag>
        </div>
      </Section>

      <Section title="Chips">
        <div className="flex flex-wrap gap-2">
          {[
            ["all", "All", null],
            ["veg", "Vegetarian", <Leaf key="l" size={16} className="text-success" />],
            ["pork", "No pork", <Dot key="d" className="bg-warning" />],
            ["spicy", "Not spicy", <Dot key="d" className="bg-danger" />],
          ].map(([id, label, lead]) => (
            <Chip key={id as string} selected={filter === id} onClick={() => setFilter(id as string)} leading={lead as ReactNode}>
              {label as string}
            </Chip>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <IngredientChip tone="warning">Pork</IngredientChip>
          <IngredientChip>Kimchi</IngredientChip>
          <IngredientChip>Tofu</IngredientChip>
          <IngredientChip>Green onion</IngredientChip>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["돼지고기", "소고기", "닭고기", "해산물", "채식"].map((d) => (
            <Chip
              key={d}
              size="sm"
              selectedTone="warning"
              selected={diet.includes(d)}
              onClick={() => setDiet((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))}
            >
              {d}
            </Chip>
          ))}
          <Chip size="sm" selectedTone="danger" selected>
            대두
          </Chip>
        </div>
      </Section>

      <Section title="Stepper & segmented">
        <div className="flex flex-wrap items-center gap-4">
          <QuantityStepper value={qty} onDecrement={() => setQty((q) => Math.max(0, q - 1))} onIncrement={() => setQty((q) => q + 1)} />
          <QuantityStepper size="lg" value={qty} onDecrement={() => setQty((q) => Math.max(0, q - 1))} onIncrement={() => setQty((q) => q + 1)} />
          {qty0 === 0 ? (
            <AddButton onClick={() => setQty0(1)} />
          ) : (
            <QuantityStepper value={qty0} onDecrement={() => setQty0((q) => q - 1)} onIncrement={() => setQty0((q) => q + 1)} />
          )}
          <SpiceMeter level={2} />
        </div>
        <div className="mt-4 grid max-w-3xl gap-4">
          <SegmentedControl
            label="맵기"
            value={spice}
            onChange={setSpice}
            options={[
              { value: 0, label: "없음" },
              { value: 1, label: <><Flames count={1} /> 순한맛</> },
              { value: 2, label: <><Flames count={2} /> 보통</> },
              { value: 3, label: <><Flames count={3} /> 매운맛</> },
            ]}
          />
          <SegmentedControl
            label="Range"
            tone="ink"
            value={range}
            onChange={setRange}
            className="w-80"
            options={[
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
              { value: "all", label: "All time" },
            ]}
          />
        </div>
      </Section>

      <Section title="Patterns (guest, 390 wide)">
        <GuestPatterns />
      </Section>

      <OrderBar href="#" count={2} title="View order" items="Samgyeopsal, Kimchi Jjigae" total={formatWon(25000)} />
    </main>
  );
}

/** Guest patterns at phone width. Also rendered alone at /design-system/guest for screenshots. */
export function GuestPatterns() {
  const [qty, setQty] = useState(1);
  return (
    <div className="w-[390px] space-y-3 bg-background p-5">
      <DishRow
        name="Samgyeopsal"
        subtitle="삼겹살 · Grilled pork belly"
        photoUrl="/photo/sam.png"
        tags={<><ChefsPickBadge>Chef&apos;s pick</ChefsPickBadge><DietTag kind="pork">Pork</DietTag></>}
        price={formatWon(16000)}
        action={<QuantityStepper value={qty} onDecrement={() => setQty((q) => Math.max(0, q - 1))} onIncrement={() => setQty((q) => q + 1)} />}
        onOpen={() => {}}
      />
      <DishRow
        name="Kimchi Jjigae"
        subtitle="김치찌개 · Kimchi stew"
        photoUrl="/photo/kim.png"
        tags={<><ChefsPickBadge>Chef&apos;s pick</ChefsPickBadge><DietTag kind="pork">Pork</DietTag><DietTag kind="spicy">Spicy</DietTag></>}
        price={formatWon(9000)}
        action={<QuantityStepper value={1} onDecrement={() => {}} onIncrement={() => {}} />}
      />
      <DishRow
        name="Dakgalbi"
        subtitle="닭갈비 · Spicy stir-fried chicken"
        photoUrl="/photo/dak.png"
        tags={<><DietTag kind="chicken">Chicken</DietTag><DietTag kind="sold-out">Sold out</DietTag></>}
        price={formatWon(14000)}
        faded
      />
      <DishRow name="Soju" subtitle="소주 · Korean spirit" photoUrl={null} price={formatWon(5000)} action={<AddButton onClick={() => {}} />} />
      <div className="grid grid-cols-3 gap-3 pt-4">
        <LanguageCard flagCountry="gb" nativeName="English" englishName="English" selected />
        <LanguageCard flagCountry="kr" nativeName="한국어" englishName="Korean" />
        <LanguageCard flagCountry="uz" nativeName="O‘zbekcha" englishName="Uzbek" />
        <LanguageCard flagCountry="ru" nativeName="Русский" englishName="Russian" />
        <LanguageCard flagCountry="cn" nativeName="中文" englishName="Chinese" />
        <MoreLanguagesCard title="More" subtitle="60+ languages" href="#" />
      </div>
      <div className="flex items-center gap-3">
        <Flag country="gb" size={32} />
        <LanguageCodeBadge code="ja" />
        <House size={20} />
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-h2">{title}</h2>
      {children}
    </section>
  );
}
