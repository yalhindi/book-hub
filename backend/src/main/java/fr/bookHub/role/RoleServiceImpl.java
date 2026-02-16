package fr.bookHub.role;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor // Génère le constructeur avec les arguments 'final'
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;

    @Override
    public Role consulterParNom(NomRole nomRole) {
        return roleRepository.findByNom(nomRole)
                .orElseThrow(() -> new RuntimeException("Erreur: Le rôle " + nomRole + " est introuvable en base."));
    }

    @Override
    public boolean existe(NomRole nomRole) {
        return roleRepository.findByNom(nomRole).isPresent();
    }

    @Override
    public Role creer(NomRole nomRole) {
        if (existe(nomRole)) {
            return consulterParNom(nomRole);
        }
        Role role = Role.builder().nom(nomRole).build();
        return roleRepository.save(role);
    }
}