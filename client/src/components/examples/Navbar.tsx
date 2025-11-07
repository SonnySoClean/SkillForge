import Navbar from '../Navbar';

export default function NavbarExample() {
  return (
    <div className="min-h-screen">
      <Navbar isLanding={true} />
      <div className="h-32"></div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">Navbar Example</h1>
        <p className="text-muted-foreground mt-2">Scroll down to see the navbar stays fixed at the top</p>
      </div>
    </div>
  );
}
