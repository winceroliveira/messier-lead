import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  FlatList,
  Text,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { NavigationProps, Lead } from '@types/index';
import Logo from '@components/Logo/Logo';
import Button from '@components/Button/Button';
import Input from '@components/Input/Input';
import EditLeadModal from '@components/EditLeadModal/EditLeadModal';
import StorageService from '@services/StorageService';
import { formatDate } from '@utils/helpers';
import { useImmersiveMode } from '@hooks/useImmersiveMode';

const LeadsListScreen: React.FC<NavigationProps> = ({ navigation, route }) => {
  const { captadorId, captadorNome } = route.params;
  
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // Ativa o modo immersive
  useImmersiveMode();

  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    filterLeads();
  }, [leads, searchText]);

  const loadLeads = async () => {
    try {
      setLoading(true);
      const captador = await StorageService.getCaptadorById(captadorId);
      if (captador) {
        setLeads(captador.leads);
      }
    } catch (error) {
      console.error('Erro ao carregar leads:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de leads.');
    } finally {
      setLoading(false);
    }
  };

  const filterLeads = () => {
    if (!searchText.trim()) {
      setFilteredLeads(leads);
      return;
    }

    const filtered = leads.filter(lead => 
      lead.nome.toLowerCase().includes(searchText.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchText.toLowerCase()) ||
      lead.empresa.toLowerCase().includes(searchText.toLowerCase())
    );
    
    setFilteredLeads(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLeads();
    setRefreshing(false);
  };

  const handleDeleteLead = (lead: Lead) => {
    Alert.alert(
      'Excluir Lead',
      `Deseja realmente excluir o lead "${lead.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.removeLeadFromCaptador(captadorId, lead.id);
              await loadLeads(); // Recarrega a lista
              Alert.alert('Sucesso', 'Lead excluído com sucesso!');
            } catch (error) {
              console.error('Erro ao excluir lead:', error);
              Alert.alert('Erro', 'Não foi possível excluir o lead.');
            }
          },
        },
      ]
    );
  };

  const handleEditLead = (lead: Lead) => {
    setSelectedLead(lead);
    setEditModalVisible(true);
  };

  const handleSaveEdit = async (updatedLead: Lead) => {
    try {
      await StorageService.updateLeadInCaptador(captadorId, updatedLead.id, updatedLead);
      await loadLeads(); // Recarrega a lista
      Alert.alert('Sucesso', 'Lead atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar lead:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o lead.');
    }
  };

  const renderLeadItem = ({ item }: { item: Lead }) => (
    <View style={styles.leadCard}>
      <View style={styles.leadHeader}>
        <Text style={styles.leadName}>{item.nome}</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleEditLead(item)}
          >
            <Text style={styles.actionButtonText}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDeleteLead(item)}
          >
            <Text style={styles.actionButtonText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.leadInfo}>
        <Text style={styles.leadText}>📧 {item.email}</Text>
        <Text style={styles.leadText}>📱 {item.telefone}</Text>
        <Text style={styles.leadText}>🏢 {item.empresa}</Text>
        {item.observacao && (
          <Text style={styles.leadText}>📝 {item.observacao}</Text>
        )}
        <Text style={styles.leadDate}>
          📅 Capturado em: {formatDate(item.dataCaptacao)}
        </Text>
      </View>
    </View>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>
        {searchText.trim() ? 'Nenhum lead encontrado' : 'Nenhum lead capturado ainda'}
      </Text>
      <Text style={styles.emptySubtext}>
        {searchText.trim() 
          ? 'Tente buscar por outro termo ou limpe a busca'
          : 'Volte para a tela anterior e comece a captar leads!'
        }
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Logo size="small" showTagline={false} />
        <Text style={styles.captadorText}>Captador: {captadorNome}</Text>
        <Text style={styles.leadsCount}>
          {filteredLeads.length} de {leads.length} lead{leads.length !== 1 ? 's' : ''} capturado{leads.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Input
          placeholder="Buscar por nome, email ou empresa..."
          value={searchText}
          onChangeText={setSearchText}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredLeads}
        renderItem={renderLeadItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={renderEmptyList}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.footer}>
        <Button
          title="Voltar"
          onPress={() => navigation.goBack()}
          variant="secondary"
        />
      </View>

      <EditLeadModal
        visible={editModalVisible}
        lead={selectedLead}
        onClose={() => {
          setEditModalVisible(false);
          setSelectedLead(null);
        }}
        onSave={handleSaveEdit}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8F4F8',
  },
  captadorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E86AB',
    textAlign: 'center',
    marginTop: 8,
  },
  leadsCount: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8F4F8',
  },
  searchInput: {
    marginBottom: 0,
  },
  listContainer: {
    padding: 16,
    flexGrow: 1,
  },
  leadCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  leadName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E86AB',
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#F0F0F0',
  },
  actionButtonText: {
    fontSize: 16,
  },
  leadInfo: {
    gap: 6,
  },
  leadText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  leadDate: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E8F4F8',
  },
});

export default LeadsListScreen;
