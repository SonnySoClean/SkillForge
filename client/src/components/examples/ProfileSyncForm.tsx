import ProfileSyncForm from '../ProfileSyncForm';

export default function ProfileSyncFormExample() {
  return (
    <div className="p-8 min-h-screen flex items-center justify-center bg-background">
      <ProfileSyncForm 
        onSync={(username) => console.log('Syncing:', username)}
      />
    </div>
  );
}
