import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  HiPlus,
  HiRocketLaunch,
  HiCurrencyDollar,
  HiChartBar,
  HiTrophy,
  HiSquaresPlus,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getDeals, createDeal, updateDeal } from '../services/deals';
import Modal from '../components/common/Modal';
import DealForm from '../components/pipeline/DealForm';
import DealCard from '../components/pipeline/DealCard';

const PIPELINE_STAGES = [
  {
    key: 'lead',
    label: 'Lead',
    headerColor: 'from-blue-500 to-blue-600',
    bgTint: 'bg-blue-50/40',
    dragOverBg: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-700',
    badgeBg: 'bg-blue-100 text-blue-700',
  },
  {
    key: 'qualification',
    label: 'Qualification',
    headerColor: 'from-indigo-500 to-indigo-600',
    bgTint: 'bg-indigo-50/40',
    dragOverBg: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    textColor: 'text-indigo-700',
    badgeBg: 'bg-indigo-100 text-indigo-700',
  },
  {
    key: 'proposal',
    label: 'Proposal',
    headerColor: 'from-purple-500 to-purple-600',
    bgTint: 'bg-purple-50/40',
    dragOverBg: 'bg-purple-50',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-700',
    badgeBg: 'bg-purple-100 text-purple-700',
  },
  {
    key: 'negotiation',
    label: 'Negotiation',
    headerColor: 'from-amber-500 to-amber-600',
    bgTint: 'bg-amber-50/40',
    dragOverBg: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-700',
    badgeBg: 'bg-amber-100 text-amber-700',
  },
  {
    key: 'closed_won',
    label: 'Closed Won',
    headerColor: 'from-emerald-500 to-emerald-600',
    bgTint: 'bg-emerald-50/40',
    dragOverBg: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    textColor: 'text-emerald-700',
    badgeBg: 'bg-emerald-100 text-emerald-700',
  },
  {
    key: 'closed_lost',
    label: 'Closed Lost',
    headerColor: 'from-red-500 to-red-600',
    bgTint: 'bg-red-50/40',
    dragOverBg: 'bg-red-50',
    borderColor: 'border-red-200',
    textColor: 'text-red-700',
    badgeBg: 'bg-red-100 text-red-700',
  },
];

const formatCurrency = (value) => {
  if (value == null || value === 0) return '$0';
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
  return `$${value.toLocaleString()}`;
};

const formatFullCurrency = (value) => {
  if (value == null || value === 0) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const PipelinePage = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [addStage, setAddStage] = useState(null);

  const { data: deals = [], isLoading, isError } = useQuery({
    queryKey: ['deals'],
    queryFn: () => getDeals(),
  });

  const dealList = useMemo(() => {
    return Array.isArray(deals) ? deals : deals?.items || deals?.data || [];
  }, [deals]);

  const dealsByStage = useMemo(() => {
    const grouped = {};
    PIPELINE_STAGES.forEach((s) => {
      grouped[s.key] = [];
    });
    dealList.forEach((deal) => {
      const stage = deal.stage || 'lead';
      if (grouped[stage]) {
        grouped[stage].push(deal);
      } else {
        grouped['lead'].push(deal);
      }
    });
    return grouped;
  }, [dealList]);

  const stats = useMemo(() => {
    const totalDeals = dealList.length;
    const totalValue = dealList.reduce((sum, d) => sum + (d.value || 0), 0);
    const avgDealSize = totalDeals > 0 ? totalValue / totalDeals : 0;
    const wonDeals = dealList.filter((d) => d.stage === 'closed_won').length;
    const closedDeals = dealList.filter(
      (d) => d.stage === 'closed_won' || d.stage === 'closed_lost'
    ).length;
    const winRate = closedDeals > 0 ? Math.round((wonDeals / closedDeals) * 100) : 0;
    return { totalDeals, totalValue, avgDealSize, winRate };
  }, [dealList]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateDeal(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      toast.success('Deal moved successfully');
    },
    onError: () => {
      toast.error('Failed to update deal stage');
    },
  });

  const createMutation = useMutation({
    mutationFn: createDeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      setShowModal(false);
      setAddStage(null);
      toast.success('Deal created successfully');
    },
    onError: () => {
      toast.error('Failed to create deal');
    },
  });

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const dealId = parseInt(draggableId.replace('deal-', ''));
    updateMutation.mutate({
      id: dealId,
      data: { stage: destination.droppableId },
    });
  };

  const handleAddDeal = (stageKey) => {
    setAddStage(stageKey);
    setShowModal(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-blue-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-blue-600 animate-spin"></div>
          </div>
          <p className="text-gray-500 font-medium">Loading pipeline...</p>
          <p className="text-gray-400 text-sm mt-1">Fetching your deals</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center bg-white rounded-2xl shadow-lg p-10 max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">!</span>
          </div>
          <p className="text-red-600 text-lg font-semibold mb-2">
            Failed to load pipeline
          </p>
          <p className="text-gray-400 text-sm">
            Please try refreshing the page or check your connection.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Gradient header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 p-6 shadow-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4"></div>
        <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-white/5 rounded-full translate-y-1/2"></div>
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <HiRocketLaunch className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Sales Pipeline</h1>
              <p className="text-blue-100 text-sm mt-0.5">
                Drag and drop deals to update stages
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-blue-200 text-xs uppercase tracking-wider font-medium">
              Total Pipeline Value
            </p>
            <p className="text-3xl font-extrabold text-white mt-0.5">
              {formatFullCurrency(stats.totalValue)}
            </p>
          </div>
        </div>
      </div>

      {/* Quick stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Deals',
            value: stats.totalDeals,
            icon: HiSquaresPlus,
            color: 'from-blue-500 to-blue-600',
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-700',
          },
          {
            label: 'Total Value',
            value: formatFullCurrency(stats.totalValue),
            icon: HiCurrencyDollar,
            color: 'from-emerald-500 to-emerald-600',
            bgColor: 'bg-emerald-50',
            textColor: 'text-emerald-700',
          },
          {
            label: 'Avg Deal Size',
            value: formatCurrency(stats.avgDealSize),
            icon: HiChartBar,
            color: 'from-purple-500 to-purple-600',
            bgColor: 'bg-purple-50',
            textColor: 'text-purple-700',
          },
          {
            label: 'Win Rate',
            value: `${stats.winRate}%`,
            icon: HiTrophy,
            color: 'from-amber-500 to-amber-600',
            bgColor: 'bg-amber-50',
            textColor: 'text-amber-700',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3 hover:shadow-md transition-shadow"
          >
            <div
              className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center flex-shrink-0`}
            >
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
              <p className={`text-lg font-bold ${stat.textColor} truncate`}>
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Kanban board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div
          className="flex gap-4 overflow-x-auto pb-6 -mx-2 px-2"
          style={{ minHeight: '65vh' }}
        >
          {PIPELINE_STAGES.map((stage) => {
            const stageDeals = dealsByStage[stage.key] || [];
            const totalValue = stageDeals.reduce(
              (sum, d) => sum + (d.value || 0),
              0
            );

            return (
              <div
                key={stage.key}
                className={`flex-shrink-0 w-[280px] rounded-xl border ${stage.borderColor} ${stage.bgTint} flex flex-col shadow-sm`}
              >
                {/* Colored column header */}
                <div
                  className={`bg-gradient-to-r ${stage.headerColor} rounded-t-xl p-3`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-white">
                      {stage.label}
                    </h3>
                    <span className="text-xs font-semibold bg-white/20 text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
                      {stageDeals.length}
                    </span>
                  </div>
                  <p className="text-xs text-white/80 font-medium">
                    {formatCurrency(totalValue)}
                  </p>
                </div>

                {/* Add deal button */}
                <button
                  onClick={() => handleAddDeal(stage.key)}
                  className={`mx-2 mt-2 flex items-center justify-center gap-1 text-xs font-medium ${stage.textColor} hover:bg-white rounded-lg py-1.5 border border-dashed ${stage.borderColor} transition-colors`}
                >
                  <HiPlus className="w-3.5 h-3.5" />
                  Add Deal
                </button>

                {/* Droppable area */}
                <Droppable droppableId={stage.key}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 p-2 overflow-y-auto transition-colors duration-200 rounded-b-xl ${
                        snapshot.isDraggingOver ? stage.dragOverBg : ''
                      }`}
                      style={{ minHeight: '80px' }}
                    >
                      {stageDeals.map((deal, index) => (
                        <Draggable
                          key={deal.id}
                          draggableId={`deal-${deal.id}`}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <DealCard
                              deal={deal}
                              provided={provided}
                              snapshot={snapshot}
                              stageKey={stage.key}
                            />
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}

                      {/* Empty state */}
                      {stageDeals.length === 0 && !snapshot.isDraggingOver && (
                        <div className="flex flex-col items-center justify-center py-10 px-4">
                          <div
                            className={`w-full border-2 border-dashed ${stage.borderColor} rounded-xl py-8 px-4 text-center`}
                          >
                            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-2">
                              <HiSquaresPlus className="w-5 h-5 text-gray-400" />
                            </div>
                            <p className="text-xs text-gray-400 font-medium">
                              Drop deals here
                            </p>
                            <p className="text-[10px] text-gray-300 mt-1">
                              or click Add Deal above
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Add Deal Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setAddStage(null);
        }}
        title="Create New Deal"
        size="lg"
      >
        <DealForm
          onSubmit={(data) => {
            const payload = addStage ? { ...data, stage: addStage } : data;
            createMutation.mutate(payload);
          }}
          onCancel={() => {
            setShowModal(false);
            setAddStage(null);
          }}
          isLoading={createMutation.isPending}
          defaultStage={addStage}
        />
      </Modal>
    </div>
  );
};

export default PipelinePage;
