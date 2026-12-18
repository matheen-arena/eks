/* EKS kubectl cheat sheet — the commands.
   Each category has commands: { c: command, t: short title, d: what it does (shown on hover) }.
   Words in <angle brackets> are placeholders to replace. Edit this file to add or change commands. */
window.CHEATSHEET = [
  {
    id: "connect", name: "Connect to EKS", icon: "plug",
    intro: "EKS is standard Kubernetes, so every kubectl command works once your kubeconfig points at the cluster. These AWS CLI commands set that up.",
    cmds: [
      { c: "aws eks update-kubeconfig --region <region> --name <cluster>", t: "Connect kubectl to a cluster", d: "Adds (or updates) the cluster in ~/.kube/config and makes it the current context. kubectl then authenticates with your current AWS credentials through `aws eks get-token`." },
      { c: "aws eks update-kubeconfig --region <region> --name <cluster> --alias <name>", t: "Connect with a short context name", d: "Same as above, but names the kubeconfig context <name> instead of the full cluster ARN, so switching contexts is easier." },
      { c: "aws eks update-kubeconfig --region <region> --name <cluster> --role-arn <role-arn>", t: "Connect by assuming an IAM role", d: "kubectl will assume this IAM role every time it gets a token. Use it when cluster access is granted to a role rather than to your own user." },
      { c: "aws eks list-clusters --region <region>", t: "List EKS clusters", d: "Shows the names of all EKS clusters in the region for the current AWS account." },
      { c: "aws eks describe-cluster --name <cluster> --region <region>", t: "Describe a cluster", d: "Returns the cluster's details: Kubernetes version, status, API endpoint, VPC config, access config and more." },
      { c: "aws eks describe-cluster --name <cluster> --query cluster.status --output text", t: "Check cluster status", d: "Prints just the status (CREATING, ACTIVE, UPDATING, DELETING or FAILED)." },
      { c: "aws eks get-token --cluster-name <cluster>", t: "Get an authentication token", d: "Generates the short-lived token kubectl sends to the EKS API server. kubectl runs this for you; run it manually only to debug authentication." },
      { c: "aws sts get-caller-identity", t: "Which AWS identity am I?", d: "Shows the IAM user or role your AWS credentials resolve to. This is the identity EKS maps to Kubernetes permissions." },
      { c: "kubectl cluster-info", t: "Show cluster endpoints", d: "Prints the address of the Kubernetes API server and core services such as CoreDNS. A quick way to confirm kubectl can reach the cluster." },
      { c: "kubectl version", t: "Client and server versions", d: "Shows your kubectl version and the cluster's Kubernetes version. kubectl should be within one minor version of the cluster." },
      { c: "kubectl auth whoami", t: "Which Kubernetes user am I?", d: "Shows the username and groups the API server sees for your current credentials, after EKS has mapped your IAM identity." }
    ]
  },
  {
    id: "access", name: "EKS access entries", icon: "key",
    intro: "Access entries are how EKS grants IAM principals access to the Kubernetes API (they replace editing the aws-auth ConfigMap).",
    cmds: [
      { c: "aws eks list-access-entries --cluster-name <cluster>", t: "List access entries", d: "Lists the IAM principals (users and roles) that have an access entry on the cluster." },
      { c: "aws eks create-access-entry --cluster-name <cluster> --principal-arn <iam-arn>", t: "Give an IAM principal access", d: "Creates an access entry for an IAM user or role. Pair it with an access policy (below) or Kubernetes RBAC to decide what it can do." },
      { c: "aws eks associate-access-policy --cluster-name <cluster> --principal-arn <iam-arn> --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy --access-scope type=cluster", t: "Make a principal cluster admin", d: "Attaches the AWS-managed cluster-admin access policy to the principal for the whole cluster." },
      { c: "aws eks associate-access-policy --cluster-name <cluster> --principal-arn <iam-arn> --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSViewPolicy --access-scope type=namespace,namespaces=<ns>", t: "Read-only access to one namespace", d: "Attaches the AWS-managed view policy, scoped to the namespaces you list." },
      { c: "aws eks list-access-policies", t: "List available access policies", d: "Shows the AWS-managed access policies (ClusterAdmin, Admin, Edit, View and others) you can associate with an access entry." },
      { c: "aws eks delete-access-entry --cluster-name <cluster> --principal-arn <iam-arn>", t: "Remove access", d: "Deletes the access entry, so the principal can no longer use the cluster." },
      { c: "kubectl describe configmap aws-auth -n kube-system", t: "View the legacy aws-auth map", d: "Shows the older aws-auth ConfigMap that maps IAM roles and users to Kubernetes groups. Clusters may still use it, depending on their authentication mode." }
    ]
  },
  {
    id: "context", name: "Contexts & config", icon: "layers",
    cmds: [
      { c: "kubectl config get-contexts", t: "List contexts", d: "Shows every context in your kubeconfig. The current one is marked with *." },
      { c: "kubectl config current-context", t: "Show the current context", d: "Prints the name of the context kubectl is using right now." },
      { c: "kubectl config use-context <context>", t: "Switch cluster", d: "Makes <context> the default, so later commands go to that cluster." },
      { c: "kubectl config set-context --current --namespace=<ns>", t: "Set the default namespace", d: "Saves <ns> as the default namespace for the current context, so you can drop -n <ns> from commands." },
      { c: "kubectl config view --minify", t: "Show the active config", d: "Shows only the cluster, user and context currently in use (credentials are redacted)." },
      { c: "kubectl config delete-context <context>", t: "Remove a context", d: "Deletes a context from your kubeconfig. The cluster itself is not touched." },
      { c: "kubectl --context <context> get pods", t: "Run one command on another cluster", d: "Uses a different context for a single command without changing the default." },
      { c: "KUBECONFIG=<path> kubectl get nodes", t: "Use a different kubeconfig file", d: "Points kubectl at another kubeconfig file for this command only." }
    ]
  },
  {
    id: "nodes", name: "Nodes", icon: "server",
    cmds: [
      { c: "kubectl get nodes -o wide", t: "List nodes", d: "Shows every worker node with its status, Kubernetes version, internal IP, OS image and container runtime." },
      { c: "kubectl get nodes -L eks.amazonaws.com/nodegroup,node.kubernetes.io/instance-type,topology.kubernetes.io/zone", t: "Nodes with node group, type and AZ", d: "Adds columns for the EKS managed node group, EC2 instance type and Availability Zone, read from standard node labels." },
      { c: "kubectl get nodes -L eks.amazonaws.com/capacityType", t: "On-Demand or Spot?", d: "Shows whether each managed-node-group node is ON_DEMAND or SPOT." },
      { c: "kubectl describe node <node>", t: "Node details", d: "Shows capacity, allocatable resources, conditions (memory or disk pressure), taints, labels, and the pods running on the node with their requests." },
      { c: "kubectl top node", t: "Node CPU and memory use", d: "Shows live CPU and memory usage per node. Needs metrics-server installed in the cluster." },
      { c: "kubectl cordon <node>", t: "Stop scheduling on a node", d: "Marks the node unschedulable. Existing pods keep running, but no new pods are placed there." },
      { c: "kubectl drain <node> --ignore-daemonsets --delete-emptydir-data", t: "Empty a node for maintenance", d: "Cordons the node and evicts its pods (respecting PodDisruptionBudgets) so they reschedule elsewhere. DaemonSet pods are left alone." },
      { c: "kubectl uncordon <node>", t: "Allow scheduling again", d: "Marks the node schedulable again after maintenance." },
      { c: "kubectl taint nodes <node> <key>=<value>:NoSchedule", t: "Add a taint", d: "Only pods that tolerate this taint will be scheduled on the node." },
      { c: "kubectl taint nodes <node> <key>=<value>:NoSchedule-", t: "Remove a taint", d: "The trailing - removes the taint." },
      { c: "kubectl label nodes <node> <key>=<value>", t: "Label a node", d: "Adds a label you can target with nodeSelector or node affinity." },
      { c: "kubectl get nodepools", t: "Karpenter / Auto Mode node pools", d: "Lists NodePools, which define what nodes Karpenter (or EKS Auto Mode) may launch. Only exists when Karpenter or Auto Mode is in use." },
      { c: "kubectl get nodeclaims", t: "Karpenter / Auto Mode node claims", d: "Lists NodeClaims: the individual nodes Karpenter or EKS Auto Mode has requested, with instance type and status." }
    ]
  },
  {
    id: "namespaces", name: "Namespaces", icon: "folder",
    cmds: [
      { c: "kubectl get namespaces", t: "List namespaces", d: "Shows all namespaces and their status." },
      { c: "kubectl create namespace <ns>", t: "Create a namespace", d: "Creates a new namespace to group and isolate resources." },
      { c: "kubectl get all -n <ns>", t: "Everything in a namespace", d: "Lists the common resources (pods, services, deployments, replicasets, jobs and more) in one namespace. It doesn't include ConfigMaps, Secrets or Ingresses." },
      { c: "kubectl get pods -A", t: "Pods in all namespaces", d: "-A (--all-namespaces) works with most get commands." },
      { c: "kubectl delete namespace <ns>", t: "Delete a namespace", d: "Deletes the namespace and everything in it. This cannot be undone." }
    ]
  },
  {
    id: "pods", name: "Pods", icon: "box",
    cmds: [
      { c: "kubectl get pods -o wide", t: "List pods", d: "Shows pods with status, restarts, age, pod IP and the node each runs on." },
      { c: "kubectl get pods -l app=<name>", t: "Filter pods by label", d: "Lists only pods whose labels match the selector." },
      { c: "kubectl get pods --field-selector status.phase!=Running -A", t: "Pods that aren't running", d: "Finds Pending, Failed, Succeeded or Unknown pods across all namespaces." },
      { c: "kubectl describe pod <pod>", t: "Pod details and events", d: "Shows containers, images, probes, volumes, node, conditions and recent events. The first place to look when a pod won't start." },
      { c: "kubectl logs <pod>", t: "Pod logs", d: "Prints the logs of the pod's container. Add -c <container> if the pod has more than one." },
      { c: "kubectl logs -f <pod> --tail=100", t: "Follow live logs", d: "Shows the last 100 lines, then streams new lines as they're written." },
      { c: "kubectl logs <pod> --previous", t: "Logs from the crashed container", d: "Shows logs from the previous container instance. Essential for CrashLoopBackOff." },
      { c: "kubectl logs <pod> --all-containers --since=1h", t: "All containers, last hour", d: "Combines logs from every container in the pod, limited to the last hour." },
      { c: "kubectl logs -l app=<name> --max-log-requests=10", t: "Logs from all matching pods", d: "Reads logs from every pod matching the label." },
      { c: "kubectl exec -it <pod> -- sh", t: "Shell into a pod", d: "Opens an interactive shell in the container. Use bash if the image has it; add -c <container> for multi-container pods." },
      { c: "kubectl exec <pod> -- env", t: "Run one command in a pod", d: "Runs a single command (here, printing environment variables) and returns its output." },
      { c: "kubectl port-forward pod/<pod> 8080:80", t: "Reach a pod from your laptop", d: "Forwards localhost:8080 to port 80 of the pod, until you stop the command." },
      { c: "kubectl cp <ns>/<pod>:<path> ./<local-path>", t: "Copy files out of a pod", d: "Copies a file or folder from the container to your machine. Swap the arguments to copy into the pod. Needs tar in the image." },
      { c: "kubectl top pod --containers", t: "Pod CPU and memory use", d: "Live CPU and memory usage per container. Needs metrics-server." },
      { c: "kubectl run <name> --image=<image> --restart=Never -it --rm -- sh", t: "Throwaway debug pod", d: "Starts a temporary pod with a shell and deletes it when you exit. Handy for testing DNS or network from inside the cluster." },
      { c: "kubectl delete pod <pod>", t: "Delete (restart) a pod", d: "Deletes the pod. If a Deployment, StatefulSet or similar owns it, a replacement is created." },
      { c: "kubectl delete pod <pod> --grace-period=0 --force", t: "Force-delete a stuck pod", d: "Removes the pod from the API immediately, without waiting for the kubelet. Use only for pods stuck in Terminating." }
    ]
  },
  {
    id: "deployments", name: "Deployments & rollouts", icon: "rocket",
    cmds: [
      { c: "kubectl get deployments", t: "List deployments", d: "Shows each deployment's ready, up-to-date and available replica counts." },
      { c: "kubectl create deployment <name> --image=<image> --replicas=3", t: "Create a deployment", d: "Quickly creates a deployment from an image. For real workloads, prefer kubectl apply with a YAML file." },
      { c: "kubectl scale deployment <name> --replicas=5", t: "Scale replicas", d: "Sets the number of pods. A HorizontalPodAutoscaler, if present, may change it again." },
      { c: "kubectl set image deployment/<name> <container>=<image>:<tag>", t: "Update the image", d: "Changes the container image, which triggers a rolling update." },
      { c: "kubectl rollout status deployment/<name>", t: "Watch a rollout", d: "Waits and reports progress until the rollout finishes or fails." },
      { c: "kubectl rollout history deployment/<name>", t: "Rollout history", d: "Lists previous revisions of the deployment." },
      { c: "kubectl rollout undo deployment/<name>", t: "Roll back", d: "Returns to the previous revision. Add --to-revision=<n> to pick a specific one." },
      { c: "kubectl rollout restart deployment/<name>", t: "Restart all pods", d: "Replaces every pod gradually with a rolling restart, for example to pick up a changed Secret or ConfigMap." },
      { c: "kubectl rollout pause deployment/<name>", t: "Pause a rollout", d: "Stops the rollout so you can make several changes, then resume with `kubectl rollout resume`." },
      { c: "kubectl autoscale deployment <name> --min=2 --max=10 --cpu-percent=70", t: "Add CPU autoscaling", d: "Creates a HorizontalPodAutoscaler that keeps average CPU near 70%. Needs metrics-server and CPU requests on the pods." },
      { c: "kubectl get hpa", t: "List autoscalers", d: "Shows HorizontalPodAutoscalers with current versus target metrics and replica counts." }
    ]
  },
  {
    id: "workloads", name: "Other workloads", icon: "grid",
    cmds: [
      { c: "kubectl get statefulsets", t: "List StatefulSets", d: "Workloads with stable pod names and per-pod storage, such as databases." },
      { c: "kubectl get daemonsets -A", t: "List DaemonSets", d: "Workloads that run one pod per node. On EKS these include aws-node (VPC CNI) and kube-proxy." },
      { c: "kubectl get replicasets", t: "List ReplicaSets", d: "Managed by Deployments. Each revision of a deployment has its own ReplicaSet." },
      { c: "kubectl get jobs", t: "List jobs", d: "One-off tasks that run pods to completion." },
      { c: "kubectl get cronjobs", t: "List CronJobs", d: "Jobs that run on a schedule." },
      { c: "kubectl create job <name> --from=cronjob/<cronjob>", t: "Run a CronJob now", d: "Starts a one-off job from the CronJob's template, without waiting for the schedule." },
      { c: "kubectl get pdb -A", t: "PodDisruptionBudgets", d: "Shows how many pods may be disrupted at once. They can block node drains and EKS node group upgrades." }
    ]
  },
  {
    id: "networking", name: "Services & networking", icon: "network",
    cmds: [
      { c: "kubectl get services -o wide", t: "List services", d: "Shows each service's type, cluster IP, external address (for LoadBalancer services) and ports." },
      { c: "kubectl expose deployment <name> --port=80 --target-port=8080", t: "Expose a deployment", d: "Creates a ClusterIP service in front of the deployment's pods." },
      { c: "kubectl expose deployment <name> --type=LoadBalancer --port=80 --target-port=8080", t: "Public load balancer", d: "Creates a LoadBalancer service. On EKS, AWS provisions an ELB (an NLB when the AWS Load Balancer Controller handles it)." },
      { c: "kubectl get endpointslices -l kubernetes.io/service-name=<service>", t: "Which pods back a service", d: "Shows the pod IPs a service currently sends traffic to. Empty means no ready pods match its selector." },
      { c: "kubectl port-forward service/<service> 8080:80", t: "Reach a service locally", d: "Forwards localhost:8080 to the service's port 80." },
      { c: "kubectl get ingress -A", t: "List ingresses", d: "Shows HTTP(S) routing rules. With the AWS Load Balancer Controller, the ADDRESS column is the ALB's DNS name." },
      { c: "kubectl describe ingress <name>", t: "Ingress details and events", d: "Shows rules, backends, and events from the controller, such as ALB creation errors." },
      { c: "kubectl get ingressclass", t: "Ingress classes", d: "Lists installed ingress controllers. With the AWS Load Balancer Controller, it is usually alb." },
      { c: "kubectl get targetgroupbindings -A", t: "ALB / NLB target groups", d: "AWS Load Balancer Controller resources that link services to ELB target groups." },
      { c: "kubectl get networkpolicies -A", t: "Network policies", d: "Lists pod firewall rules. The VPC CNI enforces them when network policy support is enabled." },
      { c: "kubectl run dns-test --image=busybox:1.36 --restart=Never -it --rm -- nslookup <service>.<ns>.svc.cluster.local", t: "Test DNS from inside the cluster", d: "Starts a temporary pod and resolves a service name through CoreDNS." }
    ]
  },
  {
    id: "config", name: "ConfigMaps & Secrets", icon: "sliders",
    cmds: [
      { c: "kubectl get configmaps", t: "List ConfigMaps", d: "Non-secret configuration stored as key-value pairs or files." },
      { c: "kubectl create configmap <name> --from-literal=<key>=<value>", t: "ConfigMap from values", d: "Creates a ConfigMap from key=value pairs. Repeat --from-literal for more keys." },
      { c: "kubectl create configmap <name> --from-file=<path>", t: "ConfigMap from a file", d: "Stores a file's contents in a ConfigMap, using the file name as the key." },
      { c: "kubectl get secrets", t: "List secrets", d: "Shows secret names and types. Values are not printed." },
      { c: "kubectl create secret generic <name> --from-literal=<key>=<value>", t: "Create a secret", d: "Creates an Opaque secret. Values are base64-encoded, not encrypted, unless envelope encryption with KMS is on." },
      { c: "kubectl create secret docker-registry <name> --docker-server=<server> --docker-username=<user> --docker-password=<password>", t: "Registry pull secret", d: "Credentials for pulling images from a private registry. Not needed for ECR when node roles have ECR read access." },
      { c: "kubectl get secret <name> -o jsonpath='{.data.<key>}' | base64 -d", t: "Read a secret value", d: "Prints one decoded value from a secret." }
    ]
  },
  {
    id: "storage", name: "Storage", icon: "database",
    cmds: [
      { c: "kubectl get storageclass", t: "Storage classes", d: "Shows the available storage classes and which one is the default. On EKS, gp3 or gp2 come from the EBS CSI driver." },
      { c: "kubectl get pvc -A", t: "Persistent volume claims", d: "Storage requests from pods. Pending usually means no matching StorageClass, or a missing CSI driver or IAM permissions." },
      { c: "kubectl get pv", t: "Persistent volumes", d: "The actual volumes (for example EBS volumes) bound to claims." },
      { c: "kubectl describe pvc <name>", t: "Why is a claim Pending?", d: "Events here explain provisioning failures, such as the EBS CSI driver lacking IAM permissions." },
      { c: "kubectl get csidrivers", t: "Installed CSI drivers", d: "Lists storage drivers such as ebs.csi.aws.com and efs.csi.aws.com." },
      { c: "kubectl get volumeattachments", t: "Volume attachments", d: "Shows which volumes are attached to which nodes. Useful when a volume is stuck attaching." }
    ]
  },
  {
    id: "rbac", name: "RBAC & IAM for pods", icon: "shield",
    cmds: [
      { c: "kubectl auth can-i <verb> <resource>", t: "Can I do this?", d: "Answers yes or no for your current identity, e.g. `kubectl auth can-i create deployments -n <ns>`." },
      { c: "kubectl auth can-i --list -n <ns>", t: "Everything I can do", d: "Lists all actions you are allowed in the namespace." },
      { c: "kubectl auth can-i <verb> <resource> --as=system:serviceaccount:<ns>:<sa>", t: "Check a service account's permissions", d: "Impersonates the service account to test its RBAC. You need impersonation rights." },
      { c: "kubectl get roles,rolebindings -n <ns>", t: "Namespace RBAC", d: "Roles and the bindings that grant them to users, groups or service accounts." },
      { c: "kubectl get clusterroles,clusterrolebindings", t: "Cluster-wide RBAC", d: "Cluster-scoped roles and bindings." },
      { c: "kubectl create serviceaccount <sa> -n <ns>", t: "Create a service account", d: "The identity pods run as. Pair it with EKS Pod Identity or IRSA to give pods AWS permissions." },
      { c: "kubectl annotate serviceaccount <sa> -n <ns> eks.amazonaws.com/role-arn=arn:aws:iam::<account-id>:role/<role>", t: "IRSA: link a service account to an IAM role", d: "With IAM Roles for Service Accounts, pods using this service account get the role's AWS credentials. Restart the pods afterwards." },
      { c: "aws eks create-pod-identity-association --cluster-name <cluster> --namespace <ns> --service-account <sa> --role-arn <role-arn>", t: "Pod Identity: link a service account to an IAM role", d: "EKS Pod Identity, the simpler alternative to IRSA. Needs the eks-pod-identity-agent add-on." },
      { c: "kubectl create token <sa> -n <ns>", t: "Get a service account token", d: "Issues a short-lived token for the service account, for testing API access." }
    ]
  },
  {
    id: "apply", name: "Create, apply & edit", icon: "edit",
    cmds: [
      { c: "kubectl apply -f <file.yaml>", t: "Apply a manifest", d: "Creates or updates the resources in the file. Use a folder or URL instead of a file to apply many at once." },
      { c: "kubectl apply -k <dir>", t: "Apply with Kustomize", d: "Builds the kustomization in <dir> and applies the result." },
      { c: "kubectl diff -f <file.yaml>", t: "Preview changes", d: "Shows what apply would change in the cluster, without changing anything." },
      { c: "kubectl create deployment <name> --image=<image> --dry-run=client -o yaml > <file.yaml>", t: "Generate YAML", d: "Prints a starter manifest without creating anything. This works with most `kubectl create` commands." },
      { c: "kubectl edit deployment <name>", t: "Edit live in your editor", d: "Opens the live object in $EDITOR and applies your changes when you save." },
      { c: "kubectl patch deployment <name> -p '{\"spec\":{\"replicas\":3}}'", t: "Patch a field", d: "Changes part of an object in place. Add --type=json or --type=merge for other patch styles." },
      { c: "kubectl label <resource> <name> <key>=<value> --overwrite", t: "Add or change a label", d: "Labels are used by selectors in services, deployments and network policies." },
      { c: "kubectl annotate <resource> <name> <key>=<value>", t: "Add an annotation", d: "Metadata used by tools and controllers, such as AWS Load Balancer Controller settings." },
      { c: "kubectl delete -f <file.yaml>", t: "Delete what a file created", d: "Removes the resources defined in the manifest." },
      { c: "kubectl replace --force -f <file.yaml>", t: "Recreate a resource", d: "Deletes and recreates the object. Use it when a field can't be changed in place." },
      { c: "kubectl wait --for=condition=Ready pod -l app=<name> --timeout=120s", t: "Wait until ready", d: "Blocks until the matching pods are Ready, or the timeout passes. Useful in scripts and CI." }
    ]
  },
  {
    id: "inspect", name: "Inspect & output", icon: "search",
    cmds: [
      { c: "kubectl get <resource> <name> -o yaml", t: "Full object as YAML", d: "Shows the complete live object, including status. Use -o json for JSON." },
      { c: "kubectl get pods -o jsonpath='{.items[*].metadata.name}'", t: "Extract fields with JSONPath", d: "Prints only the fields you ask for. Handy in scripts." },
      { c: "kubectl get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName,IP:.status.podIP", t: "Custom columns", d: "Builds your own table from any fields." },
      { c: "kubectl get pods --sort-by=.status.startTime", t: "Sort output", d: "Sorts by any field, for example restart count or creation time." },
      { c: "kubectl get pods --show-labels", t: "Show all labels", d: "Adds a LABELS column." },
      { c: "kubectl get pods -w", t: "Watch for changes", d: "Keeps the list open and prints updates as pods change state." },
      { c: "kubectl explain deployment.spec.strategy", t: "Field documentation", d: "Explains any resource field from the cluster's own API schema. Add --recursive to see all sub-fields." },
      { c: "kubectl api-resources", t: "All resource types", d: "Lists every resource type the cluster knows, including CRDs, with short names and API groups." },
      { c: "kubectl get crds", t: "Custom resource definitions", d: "Resource types added by controllers and add-ons, such as Karpenter or the AWS Load Balancer Controller." }
    ]
  },
  {
    id: "troubleshoot", name: "Troubleshooting", icon: "bug",
    cmds: [
      { c: "kubectl get events -A --sort-by=.lastTimestamp", t: "Recent events, newest last", d: "Cluster-wide events such as scheduling failures, image pull errors, OOM kills and probe failures. Events are kept for about an hour." },
      { c: "kubectl events --for pod/<pod>", t: "Events for one object", d: "Shows only the events related to a specific pod, deployment or other object." },
      { c: "kubectl get pods -A | grep -vE 'Running|Completed'", t: "Find unhealthy pods", d: "Shows pods in CrashLoopBackOff, ImagePullBackOff, Pending, Error and other bad states." },
      { c: "kubectl describe pod <pod> | grep -A 10 Events", t: "Why won't my pod start?", d: "The pod's events explain Pending (insufficient CPU or memory, taints), image pull errors and failing probes." },
      { c: "kubectl debug -it <pod> --image=busybox:1.36 --target=<container>", t: "Debug a running pod", d: "Adds an ephemeral debug container that shares the target container's processes. Works even for images without a shell." },
      { c: "kubectl debug node/<node> -it --image=ubuntu", t: "Shell on a node", d: "Starts a privileged pod on the node with the host filesystem mounted at /host. No SSH or SSM needed." },
      { c: "kubectl get --raw='/readyz?verbose'", t: "API server health", d: "Shows the API server's readiness checks." },
      { c: "kubectl get pods -n kube-system", t: "System pods", d: "On EKS this includes CoreDNS, kube-proxy, aws-node (VPC CNI) and any add-ons. Problems here affect the whole cluster." },
      { c: "kubectl logs -n kube-system -l k8s-app=aws-node --tail=50", t: "VPC CNI logs", d: "Logs from the Amazon VPC CNI. Check them when pods are stuck because no IP addresses are available." },
      { c: "kubectl logs -n kube-system -l k8s-app=kube-dns --tail=50", t: "CoreDNS logs", d: "Check these when service names don't resolve inside the cluster." },
      { c: "kubectl get ds aws-node -n kube-system -o jsonpath='{.spec.template.spec.containers[0].image}'", t: "VPC CNI version", d: "Shows the image (and so the version) of the VPC CNI running in the cluster." }
    ]
  },
  {
    id: "addons", name: "EKS add-ons", icon: "puzzle",
    intro: "EKS add-ons are managed with the AWS CLI. Their pods run in kube-system, where kubectl can inspect them.",
    cmds: [
      { c: "aws eks list-addons --cluster-name <cluster>", t: "List installed add-ons", d: "Shows the EKS-managed add-ons on the cluster, such as vpc-cni, coredns, kube-proxy, aws-ebs-csi-driver and eks-pod-identity-agent." },
      { c: "aws eks describe-addon --cluster-name <cluster> --addon-name <addon>", t: "Add-on status and version", d: "Shows the add-on's version, status and any health issues." },
      { c: "aws eks describe-addon-versions --addon-name <addon> --kubernetes-version <version>", t: "Versions available for an add-on", d: "Lists the add-on versions compatible with a Kubernetes version. Check before upgrading." },
      { c: "aws eks update-addon --cluster-name <cluster> --addon-name <addon> --addon-version <version>", t: "Upgrade an add-on", d: "Moves the add-on to a new version. Add --resolve-conflicts OVERWRITE to replace manual changes." },
      { c: "kubectl get daemonset aws-node kube-proxy -n kube-system", t: "VPC CNI and kube-proxy", d: "Both run as DaemonSets, one pod per node. DESIRED should equal READY." },
      { c: "kubectl get deployment coredns -n kube-system", t: "CoreDNS", d: "Cluster DNS. It should have at least 2 ready replicas." },
      { c: "kubectl get pods -n kube-system -l app.kubernetes.io/name=aws-ebs-csi-driver", t: "EBS CSI driver pods", d: "Needed for EBS-backed persistent volumes. The controller needs IAM permissions through IRSA or Pod Identity." },
      { c: "kubectl top pods -n kube-system", t: "System pod resource use", d: "Spot add-ons that are short on CPU or memory. Needs metrics-server." }
    ]
  },
  {
    id: "upgrades", name: "Upgrades & maintenance", icon: "refresh",
    cmds: [
      { c: "aws eks update-cluster-version --name <cluster> --kubernetes-version <version>", t: "Upgrade the control plane", d: "Upgrades the Kubernetes version of the EKS control plane by one minor version. Upgrade nodes and add-ons afterwards." },
      { c: "aws eks list-nodegroups --cluster-name <cluster>", t: "List managed node groups", d: "Names of the cluster's EKS managed node groups." },
      { c: "aws eks update-nodegroup-version --cluster-name <cluster> --nodegroup-name <nodegroup>", t: "Upgrade a managed node group", d: "Rolls the node group to the latest AMI for the cluster's Kubernetes version, draining nodes as it goes." },
      { c: "aws eks update-nodegroup-config --cluster-name <cluster> --nodegroup-name <nodegroup> --scaling-config minSize=<min>,maxSize=<max>,desiredSize=<desired>", t: "Resize a managed node group", d: "Changes the node group's minimum, maximum and desired node counts." },
      { c: "kubectl get nodes -o custom-columns=NAME:.metadata.name,VERSION:.status.nodeInfo.kubeletVersion", t: "Node Kubernetes versions", d: "Check that every node is on the expected version after an upgrade." },
      { c: "kubectl get apiservices | grep False", t: "Broken API services", d: "Unavailable aggregated APIs (often metrics-server) can break kubectl and upgrades." }
    ]
  },
  {
    id: "cleanup", name: "Delete & clean up", icon: "trash",
    cmds: [
      { c: "kubectl delete deployment <name>", t: "Delete a deployment", d: "Deletes the deployment and its pods." },
      { c: "kubectl delete pods -l app=<name>", t: "Delete pods by label", d: "Deletes every pod matching the label. Owned pods are recreated by their controller." },
      { c: "kubectl delete pods --field-selector status.phase=Failed -A", t: "Remove failed pods", d: "Cleans up pods left in the Failed state across all namespaces." },
      { c: "kubectl delete all -l app=<name> -n <ns>", t: "Delete an app's resources", d: "Deletes the common resources (deployments, services, pods and more) that carry the label. ConfigMaps, Secrets and PVCs are kept." },
      { c: "kubectl delete service <name>", t: "Delete a service", d: "For a LoadBalancer service, this also removes its AWS load balancer." }
    ]
  }
];
