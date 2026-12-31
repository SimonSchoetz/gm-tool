import { FCProps } from '@/types/fcProps.type';
import './PDDCandidatesList.css';
import { PairingCandidatePayload } from '@domain';
import { ActionContainer } from '@/components/ActionContainer/ActionContainer';
import { getDeviceDisplayName } from '../../../../helper/getDeviceDisplayName';

type Props = {
  candidates: PairingCandidatePayload[];
  onClick: (candidateId: PairingCandidatePayload['endpointId']) => void;
};

export const PDDCandidatesList: FCProps<Props> = ({ candidates, onClick }) => {
  return (
    <ul className='PDD-candidates-list'>
      {candidates.map(({ endpointId, name }) => (
        <li key={endpointId}>
          <ActionContainer
            label='Pair device'
            className='PDD-candidate'
            onClick={() => {
              onClick(endpointId);
            }}
          >
            {getDeviceDisplayName(name, endpointId)}
          </ActionContainer>
        </li>
      ))}
    </ul>
  );
};
