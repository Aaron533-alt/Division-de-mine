import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { Territory } from '../data/lualabaData';
import { LualabaInteractiveMap, DrcFlagRibbon } from './GeologicalVisuals';
import { useSiteContent } from '../context/SiteContentContext';

interface InstitutionalFooterProps {
  onOpenGuichet: () => void;
  onOpenAdmin: () => void;
  onNavigateSection: (id: string) => void;
}

export const InstitutionalFooter: React.FC<InstitutionalFooterProps> = ({
  onOpenGuichet,
  onOpenAdmin,
  onNavigateSection,
}) => {
  const { data } = useSiteContent();
  const { settings, territories } = data;
  const [selectedTerritory, setSelectedTerritory] = useState<Territory>('Kolwezi');
  const activeProfile = territories.find((t) => t.name === selectedTerritory) ?? territories[0];

  return (
    <footer className="bg-[#162235] text-white">
      <DrcFlagRibbon />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid gap-10 lg:grid-cols-12 lg:items-center"
        >
          {/* Column 1: Brand & Address */}
          <div className="space-y-5 lg:col-span-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#F7D618]">
                RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
              </p>
              <h2 className="mt-1 font-display tracking-tight text-2xl font-semibold text-white">
                {settings.heroTitle}
              </h2>
            </div>

            <div className="space-y-2.5 text-sm text-slate-300">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#CE1021]" />
                <span>{settings.officeAddress}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#007FFF]" />
                <span>{settings.officeHours}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F7D618]" />
                <span className="font-mono text-xs tabular-nums">{settings.officePhone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#007FFF]" />
                <button
                  type="button"
                  onClick={onOpenGuichet}
                  className="underline decoration-slate-500 underline-offset-4 hover:text-white cursor-pointer"
                >
                  {settings.officeEmail}
                </button>
              </p>
            </div>
          </div>

          {/* Column 2: Interactive Territory Profile Inspector */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F7D618]">
                TERRITOIRE SÉLECTIONNÉ
              </span>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {activeProfile.activePermits} titres actifs
              </span>
            </div>

            <h3 className="mt-1 font-display tracking-tight text-xl font-semibold text-white">
              {activeProfile.capital}
            </h3>
            <p className="mt-2 text-xs font-medium text-[#60A5FA]">
              Substances dominantes : {activeProfile.dominantMinerals}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {activeProfile.geologicalNote}
            </p>

            {/* Quick Territory Selector Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              {territories.map((t) => (
                <motion.button
                  key={t.name}
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedTerritory(t.name)}
                  className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedTerritory === t.name
                      ? 'bg-[#007FFF] text-white'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  {t.name}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Column 3: Lualaba Interactive Map (Inspired by Image 2 footer map) */}
          <div className="lg:col-span-4">
            <LualabaInteractiveMap
              selectedTerritory={selectedTerritory}
              onSelectTerritory={setSelectedTerritory}
              territories={territories}
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#0F172A] py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-400 sm:px-6 lg:px-8">
          <p>{settings.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigateSection('donnees-minieres')}
              className="hover:text-white cursor-pointer"
            >
              Registre Minier
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('kiosque-rapports')}
              className="hover:text-white cursor-pointer"
            >
              Rapports Géologiques
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('actualites')}
              className="hover:text-white cursor-pointer"
            >
              Actualités
            </button>
            <button
              type="button"
              onClick={onOpenGuichet}
              className="hover:text-white cursor-pointer"
            >
              Guichet Unique
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-semibold text-[#F7D618] hover:text-white cursor-pointer"
            >
              Espace Administrateur
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
