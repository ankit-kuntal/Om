'use client';

import React, { useState } from 'react';
import {
  transitionLibrary,
  getTransitionCategories,
  getTransitionsByCategory,
  type TransitionEffect,
} from '~/lib/effects/transitions';
import { Button } from '~/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { ScrollArea } from '~/components/ui/scroll-area';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Blend,
  Sun,
  Clock,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Circle,
  Rotate3D,
  RotateCw,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  Blend: <Blend className="w-4 h-4" />,
  Sun: <Sun className="w-4 h-4" />,
  Clock: <Clock className="w-4 h-4" />,
  Maximize2: <Maximize2 className="w-4 h-4" />,
  Minimize2: <Minimize2 className="w-4 h-4" />,
  ZoomIn: <ZoomIn className="w-4 h-4" />,
  ZoomOut: <ZoomOut className="w-4 h-4" />,
  Circle: <Circle className="w-4 h-4" />,
  Rotate3D: <Rotate3D className="w-4 h-4" />,
  RotateCw: <RotateCw className="w-4 h-4" />,
  RotateCcw: <RotateCcw className="w-4 h-4" />,
  ChevronLeft: <ChevronLeft className="w-4 h-4" />,
  ChevronRight: <ChevronRight className="w-4 h-4" />,
  ArrowLeft: <ArrowLeft className="w-4 h-4" />,
  ArrowRight: <ArrowRight className="w-4 h-4" />,
  ArrowUp: <ArrowUp className="w-4 h-4" />,
  ArrowDown: <ArrowDown className="w-4 h-4" />,
};

interface TransitionsPanelProps {
  onSelectTransition: (transition: TransitionEffect) => void;
}

/**
 * Transitions library panel for browsing and applying transitions
 * Organized by category with preview capabilities
 */
export const TransitionsPanel: React.FC<TransitionsPanelProps> = ({
  onSelectTransition,
}) => {
  const [selectedTransition, setSelectedTransition] = useState<string | null>(null);
  const categories = getTransitionCategories();

  const handleSelectTransition = (transition: TransitionEffect) => {
    setSelectedTransition(transition.id);
    onSelectTransition(transition);
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold">Transitions</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Add transitions between clips
        </p>
      </div>

      <Tabs defaultValue={categories[0]} className="flex-1 flex flex-col">
        {/* Category tabs */}
        <div className="px-3 pt-3 border-b border-border">
          <TabsList className="grid grid-cols-3 h-8 bg-transparent p-0 w-full">
            {categories.map(category => (
              <TabsTrigger
                key={category}
                value={category}
                className="h-7 text-xs capitalize data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Transition grid */}
        <ScrollArea className="flex-1">
          {categories.map(category => (
            <TabsContent key={category} value={category} className="p-3 space-y-2">
              {getTransitionsByCategory(category).map(transition => (
                <button
                  key={transition.id}
                  onClick={() => handleSelectTransition(transition)}
                  className={`w-full p-2 text-left rounded-lg border transition-all ${
                    selectedTransition === transition.id
                      ? 'bg-primary/10 border-primary'
                      : 'bg-muted/30 border-border hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {transition.icon && (
                      <div className="flex-shrink-0">
                        {iconMap[transition.icon] || (
                          <div className="w-4 h-4 bg-muted rounded" />
                        )}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{transition.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {transition.description}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                      {transition.defaultDurationInFrames}f
                    </div>
                  </div>
                </button>
              ))}
            </TabsContent>
          ))}
        </ScrollArea>

        {/* Apply button */}
        {selectedTransition && (
          <div className="p-3 border-t border-border bg-muted/30">
            <Button
              onClick={() => {
                const transition = transitionLibrary.find(t => t.id === selectedTransition);
                if (transition) {
                  handleSelectTransition(transition);
                }
              }}
              className="w-full h-8 text-xs"
              size="sm"
            >
              Apply Transition
            </Button>
          </div>
        )}
      </Tabs>
    </div>
  );
};
